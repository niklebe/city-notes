// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
import { PRODUCT_NAME } from '@ra/core';
import {
  createAnthropicClient,
  createHaikuTriage,
  createSonnetJudge,
} from '@ra/core/analysis/anthropic';
import { createJevTriage } from '@ra/core/analysis/jev';
import { createDb } from '@ra/core/db';
import { parseEnv, workerEnvSchema } from '@ra/core/env';
import { createAnalysisWorker } from '@ra/core/pipeline/flow';
import { createAnalysisQueue, scheduleSweep } from '@ra/core/queues';
import { createRevalidateClient } from '@ra/core/revalidate';
import { createStorage } from '@ra/core/storage';
import { Redis } from 'ioredis';
import { startHealthServer } from './health';

const env = parseEnv(workerEnvSchema);
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const { db, pool } = createDb(env.DATABASE_URL, { max: env.WORKER_CONCURRENCY + 2 });
const queue = createAnalysisQueue(redis);
const anthropic = createAnthropicClient(env.ANTHROPIC_API_KEY);

const worker = createAnalysisWorker(
  {
    db,
    storage: createStorage(env),
    redis,
    queue,
    l1: createJevTriage({
      endpoint: env.JEV_BASE_URL,
      apiKey: env.JEV_API_KEY,
      model: env.L1_MODEL,
    }),
    l1Fallback: createHaikuTriage({ client: anthropic, model: env.L1_FALLBACK_MODEL }),
    l2: createSonnetJudge({ client: anthropic, model: env.L2_MODEL }),
    config: {
      l1High: env.L1_HIGH_CONFIDENCE,
      l1Low: env.L1_LOW_CONFIDENCE,
      l2DailyCap: env.L2_DAILY_CAP,
    },
    revalidate: createRevalidateClient(env.WEB_INTERNAL_URL, env.REVALIDATE_SECRET),
  },
  redis,
  env.WORKER_CONCURRENCY,
);
worker.on('failed', (job, err) => {
  console.error(
    `worker: ${job?.name} ${job?.data.noteId} attempt ${job?.attemptsMade}: ${err.message}`,
  );
});
await scheduleSweep(queue);
const health = startHealthServer(env.HEALTH_PORT, { redis, pool });

console.log(
  `${PRODUCT_NAME} worker started (concurrency ${env.WORKER_CONCURRENCY}, health :${env.HEALTH_PORT})`,
);

async function shutdown(signal: string) {
  console.log(`worker: ${signal}, shutting down`);
  health.close();
  await worker.close(); // lets active jobs finish
  await queue.close();
  await pool.end();
  redis.disconnect();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
