// @feature City Note Analysis (city-note-analysis)
// Owner Retry, kept apart from the worker code so the web app can import it without sharp or
// the BullMQ Worker.
import { eq, sql } from 'drizzle-orm';
import type { Db } from '../db';
import { cityNote } from '../db/schema';
import { enqueueStage, type AnalysisQueue } from '../queues';

/** A fresh run id: new job ids for every stage (r = Owner Retry, s = sweep). */
export const newRunId = (prefix: 'r' | 's') => `${prefix}${Date.now().toString(36)}`;

/**
 * Owner Retry: analyse again from L1 with a new run. Earlier Triage and Judgement rows stay
 * (append-only); the City Note just stops pointing at them. Overrides are kept.
 */
export async function retryAnalysis(db: Db, queue: AnalysisQueue, noteId: string) {
  const run = newRunId('r');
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
