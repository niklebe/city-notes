// @feature Platform Infrastructure (platform-infrastructure)
import { PRODUCT_NAME } from '@ra/core';
import { createDb } from '@ra/core/db';
import { parseEnv, workerEnvSchema } from '@ra/core/env';
import { Redis } from 'ioredis';
import { startHealthServer } from './health';

const env = parseEnv(workerEnvSchema);
const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
const { pool } = createDb(env.DATABASE_URL, { max: env.WORKER_CONCURRENCY + 2 });
const health = startHealthServer(env.HEALTH_PORT, { redis, pool });

console.log(
  `${PRODUCT_NAME} worker started (concurrency ${env.WORKER_CONCURRENCY}, health :${env.HEALTH_PORT})`,
);

async function shutdown(signal: string) {
  console.log(`worker: ${signal}, shutting down`);
  health.close();
  await pool.end();
  redis.disconnect();
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
