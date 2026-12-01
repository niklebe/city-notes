// @feature City Note Analysis (city-note-analysis)
// `judge` (L2): one Sonnet structured-output call under the daily cap. Invalid output or a
// refusal is retried once in place, then stored as an errored Judgement for L3 to route to
// review. Transient errors are thrown for BullMQ to retry with backoff.
import { eq } from 'drizzle-orm';
import { ModelError, type JudgementResult } from '../analysis/types';
import { cityNote, judgement, neighbourhood } from '../db/schema';
import { analysisJpegKey } from '../storage';
import { L2_PROMPT_VERSION, TAXONOMY_VERSION } from '../versions';
import type { PipelineDeps, StageContext, StageResult } from './context';

export const l2CapKey = (d: Date) => `l2:calls:${d.toISOString().slice(0, 10)}`;

/** Next UTC midnight plus up to 10 minutes of jitter, so a backlog does not stampede. */
export function nextUtcDay(now: Date): number {
  const d = new Date(now);
  d.setUTCHours(24, 0, 0, 0);
  return d.getTime() + Math.floor(Math.random() * 10 * 60_000);
}

/** Count one L2 call against today's cap; over the cap, move the job to tomorrow. */
async function reserveL2Call(deps: PipelineDeps, ctx: StageContext) {
  const now = deps.now?.() ?? new Date();
  const key = l2CapKey(now);
  const n = await deps.redis.incr(key);
  if (n === 1) await deps.redis.expire(key, 2 * 24 * 3600);
  if (n > deps.config.l2DailyCap) {
    await deps.redis.decr(key);
    await ctx.delayUntil(nextUtcDay(now));
  }
}

export async function judge(
  deps: PipelineDeps,
  noteId: string,
  ctx: StageContext,
): Promise<StageResult> {
  const { db, storage } = deps;
  const [note] = await db
    .select({
      id: cityNote.id,
      remark: cityNote.remark,
      currentJudgementId: cityNote.currentJudgementId,
      nbEl: neighbourhood.nameEl,
      nbEn: neighbourhood.nameEn,
    })
    .from(cityNote)
    .leftJoin(neighbourhood, eq(neighbourhood.id, cityNote.neighbourhoodId))
    .where(eq(cityNote.id, noteId));
  if (!note) return { next: null };
  if (note.currentJudgementId) return { next: 'settle' };

  const jpeg = await storage.getBuffer(analysisJpegKey(noteId));
  if (!jpeg) throw new ModelError('transient', `analysis JPEG missing for ${noteId}`);
  const input = {
    jpeg,
    remark: note.remark ?? undefined,
    neighbourhood: note.nbEl && note.nbEn ? { el: note.nbEl, en: note.nbEn } : undefined,
  };

  let result: JudgementResult | undefined;
  let contentError: ModelError | undefined;
  for (let i = 0; i < 2 && !result; i++) {
    await reserveL2Call(deps, ctx);
    try {
      result = await deps.l2.judge(input);
    } catch (err) {
      const e = err instanceof ModelError ? err : new ModelError('transient', String(err));
      if (e.kind !== 'content' && e.kind !== 'invalid-output') throw e;
      contentError = e;
    }
  }

  const base = {
    noteId,
    model: deps.l2.id,
    promptVersion: L2_PROMPT_VERSION,
    taxonomyVersion: TAXONOMY_VERSION,
  };
  const [row] = result
    ? await db
        .insert(judgement)
        .values({
          ...base,
          model: result.model,
          observation: result.output.observation,
          category: result.output.category,
          severity: result.output.severity,
          ridiculousness: result.output.ridiculousness,
          captionEl: result.output.caption_el,
          captionEn: result.output.caption_en,
          jokeEl: result.output.joke_el,
          jokeEn: result.output.joke_en,
          confidence: result.output.confidence,
          remarkConflict: result.output.remark_conflict,
          unclassifiableReason: result.output.unclassifiable_reason,
          raw: result.raw as object,
          usage: result.usage,
          costUsd: result.costUsd,
        })
        .returning({ id: judgement.id })
    : await db
        .insert(judgement)
        .values({
          ...base,
          errorClass: contentError!.kind,
          raw: { message: contentError!.message, raw: contentError!.extra.raw ?? null },
        })
        .returning({ id: judgement.id });
  await db.update(cityNote).set({ currentJudgementId: row!.id }).where(eq(cityNote.id, noteId));
  return { next: 'settle' };
}
