// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// What every pipeline stage receives: its dependencies (injected, so tests swap models and
// clocks) and the per-job context from BullMQ.
import { eq, sql } from 'drizzle-orm';
import type { Redis } from 'ioredis';
import type { JudgeModel, TriageModel } from '../analysis/types';
import type { City } from '../city';
import type { Db } from '../db';
import { cityNote } from '../db/schema';
import type { AnalysisQueue, GeocodeQueue, Stage } from '../queues';
import type { Storage } from '../storage';

export type PipelineConfig = {
  /** L1 "no problem" at or above this probability skips L2. */
  l1High: number;
  l1Low: number;
  l2DailyCap: number;
  /** Backoff between the two L1 primary attempts before the fallback (ms). */
  l1BackoffMs?: number;
};

export type PipelineDeps = {
  db: Db;
  city: City;
  storage: Storage;
  redis: Redis;
  queue: AnalysisQueue;
  /** Address lookups; the sweep queues the ones still missing. */
  geocodeQueue: GeocodeQueue;
  l1: TriageModel;
  l1Fallback: TriageModel | null;
  l2: JudgeModel;
  config: PipelineConfig;
  /** Tells the web app to drop cached public data (internal revalidation route). */
  revalidate: (tags: string[]) => Promise<void>;
  now?: () => Date;
};

export type StageContext = {
  run: string | null;
  /** True on the job's final BullMQ attempt: give up gracefully instead of throwing. */
  isLastAttempt: boolean;
  /** Re-schedule this job for `atMs` (epoch ms). Never returns. */
  delayUntil: (atMs: number) => Promise<never>;
};

export type StageResult = { next: Stage | null };

export type StatusValue = (typeof cityNote.$inferSelect)['status'];

export async function setStatus(
  db: Db,
  noteId: string,
  status: StatusValue,
  extra: Partial<typeof cityNote.$inferInsert> = {},
) {
  await db
    .update(cityNote)
    .set({ status, statusChangedAt: sql`now()`, ...extra })
    .where(eq(cityNote.id, noteId));
}

/** Tags the web app's data cache uses for the public list and one City Note. */
export const cacheTags = (noteId: string) => ['city-notes', `city-note-${noteId}`];
