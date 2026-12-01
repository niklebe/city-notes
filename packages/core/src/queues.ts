// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// BullMQ queue names and deterministic job ids (ADR 0003). Adding a job whose id already exists
// does nothing, so re-queueing is always safe. BullMQ forbids ':' in custom ids, hence '_'.
import { Queue, type ConnectionOptions } from 'bullmq';
import { L1_PROMPT_VERSION, L2_PROMPT_VERSION, TAXONOMY_VERSION } from './versions';

export const ANALYSIS_QUEUE = 'analysis';

export const STAGES = ['ingest', 'triage', 'judge', 'settle'] as const;
export type Stage = (typeof STAGES)[number];

export type StageJobData = { noteId: string; attempt?: number };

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
export function stageJobId(noteId: string, stage: Stage, run?: string): string {
  const base = `${noteId}_${stage}_${STAGE_PROMPT[stage]}_${TAXONOMY_VERSION}`;
  return run ? `${base}_${run}` : base;
}

export function createAnalysisQueue(connection: ConnectionOptions) {
  return new Queue<StageJobData, unknown, Stage>(ANALYSIS_QUEUE, {
    connection,
    defaultJobOptions: {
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
  run?: string,
) {
  await queue.add(stage, { noteId }, { jobId: stageJobId(noteId, stage, run) });
}
