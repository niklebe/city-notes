// @feature City Note Analysis (city-note-analysis)
// @feature Analysis Evaluation (analysis-evaluation)
// `triage` (L1): typed questions to Jev, Haiku if Jev fails. A stored Triage is never paid for
// twice. A confident "no problem" skips L2; if L1 cannot run at all, L2 still runs and L3
// records the agreement as not_checked.
import { eq } from 'drizzle-orm';
import { triageWithFallback } from '../analysis/fallback';
import { ModelError } from '../analysis/types';
import { cityNote, judgement, triage as triageTable } from '../db/schema';
import { analysisJpegKey } from '../storage';
import { L1_PROMPT_VERSION, TAXONOMY_VERSION } from '../versions';
import type { PipelineDeps, StageContext, StageResult } from './context';

/** Model id of the synthetic Judgement written when L1 skips L2 (no model was called). */
export const L1_SKIP_MODEL = 'l1-skip';

/** The skip rule: a stored Triage that confidently sees no problem makes L2 unnecessary. */
export function isConfidentNoProblem(
  t: {
    errorClass?: string | null;
    problemVisible: boolean | null;
    confidences: { problem_visible?: number } | null;
  },
  l1High: number,
): boolean {
  return (
    !t.errorClass && t.problemVisible === false && (t.confidences?.problem_visible ?? 0) >= l1High
  );
}

const retryable = (e: ModelError) =>
  e.kind === 'transient' || e.kind === 'rate-limit' || e.kind === 'auth';

export async function triage(
  deps: PipelineDeps,
  noteId: string,
  ctx: StageContext,
): Promise<StageResult> {
  const { db, storage, config } = deps;
  const [note] = await db.select().from(cityNote).where(eq(cityNote.id, noteId));
  if (!note) return { next: null };
  if (note.currentJudgementId) return { next: 'settle' };

  let row = note.currentTriageId
    ? (await db.select().from(triageTable).where(eq(triageTable.id, note.currentTriageId)))[0]
    : undefined;

  if (!row) {
    const jpeg = await storage.getBuffer(analysisJpegKey(noteId));
    if (!jpeg) throw new ModelError('transient', `analysis JPEG missing for ${noteId}`);
    const outcome = await triageWithFallback(
      deps.l1,
      deps.l1Fallback,
      { jpeg },
      { backoffMs: config.l1BackoffMs },
    );
    const base = {
      noteId,
      promptVersion: L1_PROMPT_VERSION,
      taxonomyVersion: TAXONOMY_VERSION,
    };
    if (outcome.ok) {
      const r = outcome.result;
      [row] = await db
        .insert(triageTable)
        .values({
          ...base,
          promptVersion: r.promptVersion ?? base.promptVersion,
          model: r.model,
          calibrated: r.calibrated,
          problemVisible: r.problemVisible,
          family: r.family,
          attributes: r.attributes,
          facesVisible: r.facesVisible,
          platesVisible: r.platesVisible,
          confidences: r.confidences,
          // When the fallback answered, keep why the primary failed next to its answer.
          raw: (outcome.usedFallback
            ? {
                primaryError: outcome.primaryError
                  ? { kind: outcome.primaryError.kind, message: outcome.primaryError.message }
                  : null,
                response: r.raw,
              }
            : r.raw) as object,
          usage: r.usage,
          costUsd: r.costUsd,
          errorClass: null,
        })
        .returning();
    } else {
      const last = outcome.errors.at(-1)!;
      if (outcome.errors.some(retryable) && !ctx.isLastAttempt) throw last;
      [row] = await db
        .insert(triageTable)
        .values({
          ...base,
          model: deps.l1Fallback ? `${deps.l1.id}+${deps.l1Fallback.id}` : deps.l1.id,
          calibrated: false,
          errorClass: outcome.errors.map((e) => e.kind).join(','),
          raw: outcome.errors.map((e) => ({ kind: e.kind, message: e.message })),
        })
        .returning();
    }
    await db.update(cityNote).set({ currentTriageId: row!.id }).where(eq(cityNote.id, noteId));
  }

  if (!isConfidentNoProblem(row!, config.l1High)) return { next: 'judge' };

  // Skip L2: record Category `unclassifiable` without a model call; L3 routes it to review.
  const [j] = await db
    .insert(judgement)
    .values({
      noteId,
      model: L1_SKIP_MODEL,
      promptVersion: L1_PROMPT_VERSION,
      taxonomyVersion: TAXONOMY_VERSION,
      category: 'unclassifiable',
      unclassifiableReason: 'no_problem_visible',
      costUsd: 0,
    })
    .returning({ id: judgement.id });
  await db.update(cityNote).set({ currentJudgementId: j!.id }).where(eq(cityNote.id, noteId));
  return { next: 'settle' };
}
