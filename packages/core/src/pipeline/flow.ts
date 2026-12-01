// @feature City Note Analysis (city-note-analysis)
// The staged flow ingest -> triage -> judge -> settle on one BullMQ queue (design.md D6). Each
// stage stores its result before queueing the next, so a retried or requeued stage skips work
// already done. Postgres Status is the truth; the sweep repairs anything the queue lost.
import { DelayedError, Worker, type ConnectionOptions, type Job } from 'bullmq';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
import { ModelError } from '../analysis/types';
import type { Db } from '../db';
import { cityNote } from '../db/schema';
import {
  ANALYSIS_QUEUE,
  enqueueStage,
  RETRY_DELAYS_MS,
  stageJobId,
  type AnalysisQueue,
  type JobName,
  type Stage,
  type StageJobData,
} from '../queues';
import { setStatus, type PipelineDeps, type StageContext, type StageResult } from './context';
import { ingest } from './ingest';
import { judge } from './judge';
import { settle } from './settle';
import { triage } from './triage';

/** A City Note in `uploaded` or `analysing` longer than this is considered stuck. */
export const STUCK_AFTER_MS = 15 * 60_000;

const HANDLERS: Record<
  Stage,
  (d: PipelineDeps, id: string, c: StageContext) => Promise<StageResult>
> = {
  ingest: (d, id) => ingest(d, id),
  triage,
  judge,
  settle: (d, id) => settle(d, id),
};

/**
 * Run one stage for one City Note. Jobs from an older run (the Owner retried, or the sweep
 * restarted it) and City Notes no longer in analysis are ignored. On the final attempt a
 * thrown error makes the City Note `failed`.
 */
export async function runStage(
  deps: PipelineDeps,
  stage: Stage,
  data: StageJobData,
  ctx: StageContext,
): Promise<'done' | 'stale'> {
  const [note] = await deps.db
    .select({ status: cityNote.status, run: cityNote.analysisRun })
    .from(cityNote)
    .where(eq(cityNote.id, data.noteId));
  if (!note || (note.run ?? null) !== (data.run ?? null)) return 'stale';
  if (note.status !== 'uploaded' && note.status !== 'analysing') return 'stale';
  try {
    const { next } = await HANDLERS[stage](deps, data.noteId, ctx);
    if (next) await enqueueStage(deps.queue, data.noteId, next, data.run);
    return 'done';
  } catch (err) {
    if (err instanceof DelayedError) throw err;
    if (ctx.isLastAttempt) {
      const kind = err instanceof ModelError ? err.kind : 'error';
      await setStatus(deps.db, data.noteId, 'failed', {
        reviewReason: `retries_exhausted:${kind}`,
      });
      await deps.revalidate(['city-notes']).catch(() => {});
    }
    throw err;
  }
}

/** Which stage a City Note needs next, from what Postgres says is already done. */
export function pendingStage(n: {
  ingestedAt: Date | null;
  currentTriageId: string | null;
  currentJudgementId: string | null;
}): Stage {
  if (!n.ingestedAt) return 'ingest';
  if (!n.currentJudgementId && !n.currentTriageId) return 'triage';
  if (!n.currentJudgementId) return 'judge';
  return 'settle';
}

const LIVE_STATES = new Set(['waiting', 'active', 'delayed', 'prioritized', 'waiting-children']);
const newRun = (prefix: string) => `${prefix}${Date.now().toString(36)}`;

/**
 * Requeue City Notes stuck in `uploaded`/`analysing` whose pending stage has no live job
 * (lost, or finished without queueing the next stage). Jobs waiting on backoff or the daily cap
 * are live and left alone. A requeue starts a new run so its job ids are fresh.
 */
export async function sweep(deps: Pick<PipelineDeps, 'db' | 'queue'>, now = new Date()) {
  const stuck = await deps.db
    .select({
      id: cityNote.id,
      run: cityNote.analysisRun,
      ingestedAt: cityNote.ingestedAt,
      currentTriageId: cityNote.currentTriageId,
      currentJudgementId: cityNote.currentJudgementId,
    })
    .from(cityNote)
    .where(
      and(
        inArray(cityNote.status, ['uploaded', 'analysing']),
        lt(cityNote.statusChangedAt, new Date(now.getTime() - STUCK_AFTER_MS)),
      ),
    );
  const requeued: string[] = [];
  for (const n of stuck) {
    const stage = pendingStage(n);
    const job = await deps.queue.getJob(stageJobId(n.id, stage, n.run));
    if (job && LIVE_STATES.has(await job.getState())) continue;
    const run = newRun('s');
    await deps.db
      .update(cityNote)
      .set({ analysisRun: run, statusChangedAt: sql`now()` })
      .where(eq(cityNote.id, n.id));
    await enqueueStage(deps.queue, n.id, stage, run);
    requeued.push(n.id);
  }
  return { requeued };
}

/**
 * Owner Retry: analyse again from L1 with a new run. Earlier Triage and Judgement rows stay
 * (append-only); the City Note just stops pointing at them. Overrides are kept.
 */
export async function retryAnalysis(db: Db, queue: AnalysisQueue, noteId: string) {
  const run = newRun('r');
  const updated = await db
    .update(cityNote)
    .set({
      status: 'analysing',
      statusChangedAt: sql`now()`,
      analysisRun: run,
      currentTriageId: null,
      currentJudgementId: null,
      reviewReason: null,
      agreement: null,
    })
    .where(eq(cityNote.id, noteId))
    .returning({ id: cityNote.id });
  if (!updated[0]) return { found: false as const };
  await enqueueStage(queue, noteId, 'ingest', run);
  return { found: true as const, run };
}

/** BullMQ backoff: the fixed schedule, or longer when the provider asked us to wait. */
export function retryDelay(attemptsMade: number, err?: Error): number {
  const base = RETRY_DELAYS_MS[Math.min(attemptsMade, RETRY_DELAYS_MS.length) - 1] ?? 60_000;
  const asked = err instanceof ModelError ? (err.extra.retryAfterMs ?? 0) : 0;
  return Math.max(base, asked);
}

export function stageContext(job: Job<StageJobData>, token?: string): StageContext {
  return {
    run: job.data.run ?? null,
    isLastAttempt: job.attemptsMade + 1 >= (job.opts.attempts ?? 1),
    delayUntil: async (atMs) => {
      await job.moveToDelayed(atMs, token);
      throw new DelayedError();
    },
  };
}

export function createAnalysisWorker(
  deps: PipelineDeps,
  connection: ConnectionOptions,
  concurrency: number,
  opts: { retryDelay?: typeof retryDelay } = {},
) {
  const delay = opts.retryDelay ?? retryDelay;
  return new Worker<StageJobData, unknown, JobName>(
    ANALYSIS_QUEUE,
    async (job, token) => {
      if (job.name === 'sweep') return sweep(deps);
      return runStage(deps, job.name, job.data, stageContext(job, token));
    },
    {
      connection,
      concurrency,
      settings: { backoffStrategy: (attemptsMade, _type, err) => delay(attemptsMade, err) },
    },
  );
}
