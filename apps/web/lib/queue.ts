// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
import 'server-only';
import { createAnalysisQueue, type AnalysisQueue } from '@ra/core/queues';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raQueue?: AnalysisQueue };

export function analysisQueue(): AnalysisQueue {
  g.__raQueue ??= createAnalysisQueue({ url: serverEnv().REDIS_URL });
  return g.__raQueue;
}
