// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// BullMQ queue names and deterministic job ids (ADR 0003). Adding a job whose id already exists
// does nothing, so re-queueing is always safe. BullMQ forbids ':' in custom ids, hence '_'.
import { Queue, type ConnectionOptions } from 'bullmq';
import { L1_PROMPT_VERSION, L2_PROMPT_VERSION, TAXONOMY_VERSION } from './versions';

export const ANALYSIS_QUEUE = 'analysis';

export const STAGES = ['ingest', 'triage', 'judge', 'settle'] as const;
export type Stage = (typeof STAGES)[number];

export type StageJobData = { noteId: string; run?: string | null };
export type JobName = Stage | 'sweep';

/** Attempts per stage job; transient failures past this make the City Note `failed`. */
export const STAGE_ATTEMPTS = 5;
/** Waits between attempts: 1, 3, 8, 18 min (about 30 min in all). */
export const RETRY_DELAYS_MS = [60_000, 180_000, 480_000, 1_080_000];
export const SWEEP_EVERY_MS = 5 * 60_000;

/** Which prompt version a stage's result depends on. */
const STAGE_PROMPT: Record<Stage, string> = {
  ingest: 'l0',
  triage: L1_PROMPT_VERSION,
  judge: L2_PROMPT_VERSION,
  settle: `${L1_PROMPT_VERSION}-${L2_PROMPT_VERSION}`,
};

/**
 * `{noteId}_{stage}_{promptVersion}_{taxonomyVersion}`, plus a run suffix when the Owner retries
 * (so a retry is a new job rather than a duplicate of a finished one).
 */
export function stageJobId(noteId: string, stage: Stage, run?: string | null): string {
  const base = `${noteId}_${stage}_${STAGE_PROMPT[stage]}_${TAXONOMY_VERSION}`;
  return run ? `${base}_${run}` : base;
}

/** Address lookups run on their own queue, outside the Analysis Status (design.md D6). */
export const GEOCODE_QUEUE = 'geocode';
export const GEOCODE_ATTEMPTS = 3;
export const GEOCODE_BACKOFF_MS = 60_000;

export type GeocodeJobData = { noteId: string };

/** One job per City Note and point, so enqueueing again is safe and a moved pin is a new job. */
export function geocodeJobId(noteId: string, lon: number, lat: number): string {
  return `${noteId}_geocode_${lon.toFixed(5)}_${lat.toFixed(5)}`;
}

export function createGeocodeQueue(connection: ConnectionOptions) {
  return new Queue<GeocodeJobData, unknown, 'geocode'>(GEOCODE_QUEUE, {
    connection,
    defaultJobOptions: {
      attempts: GEOCODE_ATTEMPTS,
      backoff: { type: 'exponential', delay: GEOCODE_BACKOFF_MS },
      // Postgres is the truth: a kept job would block asking again for the same point.
      removeOnComplete: true,
      removeOnFail: true,
    },
  });
}

export type GeocodeQueue = ReturnType<typeof createGeocodeQueue>;

export async function enqueueGeocode(
  queue: GeocodeQueue,
  noteId: string,
  at: { lon: number; lat: number },
) {
  await queue.add('geocode', { noteId }, { jobId: geocodeJobId(noteId, at.lon, at.lat) });
}

export function createAnalysisQueue(connection: ConnectionOptions) {
  return new Queue<StageJobData, unknown, JobName>(ANALYSIS_QUEUE, {
    connection,
    defaultJobOptions: {
      attempts: STAGE_ATTEMPTS,
      backoff: { type: 'analysis' },
      removeOnComplete: { age: 7 * 24 * 3600, count: 5000 },
      removeOnFail: { age: 30 * 24 * 3600 },
    },
  });
}

export type AnalysisQueue = ReturnType<typeof createAnalysisQueue>;

export async function enqueueStage(
  queue: AnalysisQueue,
  noteId: string,
  stage: Stage,
  run?: string | null,
) {
  await queue.add(stage, { noteId, run: run ?? null }, { jobId: stageJobId(noteId, stage, run) });
}

/** The repeatable sweep that requeues stuck City Notes (idempotent: upserts one scheduler). */
export async function scheduleSweep(queue: AnalysisQueue) {
  await queue.upsertJobScheduler(
    'sweep',
    { every: SWEEP_EVERY_MS },
    { name: 'sweep', data: { noteId: '' }, opts: { attempts: 1 } },
  );
}
