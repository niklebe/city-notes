// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
import 'server-only';
import {
  createAnalysisQueue,
  createGeocodeQueue,
  type AnalysisQueue,
  type GeocodeQueue,
} from '@city-notes/core/queues';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raQueue?: AnalysisQueue; __raGeocodeQueue?: GeocodeQueue };

export function analysisQueue(): AnalysisQueue {
  g.__raQueue ??= createAnalysisQueue({ url: serverEnv().REDIS_URL });
  return g.__raQueue;
}

export function geocodeQueue(): GeocodeQueue {
  g.__raGeocodeQueue ??= createGeocodeQueue({ url: serverEnv().REDIS_URL });
  return g.__raGeocodeQueue;
}
