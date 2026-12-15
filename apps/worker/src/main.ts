// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import {
  createAnthropicClient,
  createHaikuTriage,
  createSonnetJudge,
} from '@city-notes/core/analysis/anthropic';
import { resolveCity } from '@city-notes/core/city';
import { createJevTriage } from '@city-notes/core/analysis/jev';
import { createDb } from '@city-notes/core/db';
import { createGeocoder } from '@city-notes/core/geocoder';
import { createGeocodeWorker } from '@city-notes/core/geocoding';
import { parseEnv, workerEnvSchema } from '@city-notes/core/env';
import { createAnalysisWorker } from '@city-notes/core/pipeline/flow';
import { createAnalysisQueue, createGeocodeQueue, scheduleSweep } from '@city-notes/core/queues';
import { createRevalidateClient } from '@city-notes/core/revalidate';
import { createStorage } from '@city-notes/core/storage';
import { Redis } from 'ioredis';
import { startHealthServer } from './health';

const env = parseEnv(workerEnvSchema);
const city = resolveCity(env.CITY);
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const { db, pool } = createDb(env.DATABASE_URL, { max: env.WORKER_CONCURRENCY + 3 });
const queue = createAnalysisQueue(redis);
const geocodeQueue = createGeocodeQueue(redis);
const revalidate = createRevalidateClient(env.WEB_INTERNAL_URL, env.REVALIDATE_SECRET);
const anthropic = createAnthropicClient(env.ANTHROPIC_API_KEY);

const worker = createAnalysisWorker(
  {
    db,
    city,
    storage: createStorage(env),
    redis,
    queue,
    geocodeQueue,
    l1: createJevTriage({
      endpoint: env.JEV_BASE_URL,
      apiKey: env.JEV_API_KEY,
      model: env.L1_MODEL,
    }),
    l1Fallback: createHaikuTriage({ client: anthropic, model: env.L1_FALLBACK_MODEL, city }),
    l2: createSonnetJudge({ client: anthropic, model: env.L2_MODEL, city }),
    config: {
      l1High: env.L1_HIGH_CONFIDENCE,
      l1Low: env.L1_LOW_CONFIDENCE,
      l2DailyCap: env.L2_DAILY_CAP,
    },
    revalidate,
  },
  redis,
  env.WORKER_CONCURRENCY,
);
worker.on('failed', (job, err) => {
  console.error(
    `worker: ${job?.name} ${job?.data.noteId} attempt ${job?.attemptsMade}: ${err.message}`,
  );
});
const geocodeWorker = createGeocodeWorker(
  {
    db,
    city,
    geocoder: createGeocoder({
      baseUrl: env.GEOCODER_URL,
      userAgent: env.GEOCODER_USER_AGENT,
      localLanguage: city.localLanguage,
    }),
    revalidate,
  },
  redis,
);
geocodeWorker.on('failed', (job, err) => {
  console.error(`worker: geocode ${job?.data.noteId} attempt ${job?.attemptsMade}: ${err.message}`);
});
await scheduleSweep(queue);
const health = startHealthServer(env.HEALTH_PORT, { redis, pool });

console.log(
  `${city.siteName[city.defaultLanguage]} worker started (concurrency ${env.WORKER_CONCURRENCY}, health :${env.HEALTH_PORT})`,
);

async function shutdown(signal: string) {
  console.log(`worker: ${signal}, shutting down`);
  health.close();
  await Promise.all([worker.close(), geocodeWorker.close()]); // lets active jobs finish
  await Promise.all([queue.close(), geocodeQueue.close()]);
  await pool.end();
  redis.disconnect();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
