// @feature Platform Infrastructure (platform-infrastructure)
import { PRODUCT_NAME } from '@ra/core';
import { parseEnv, workerEnvSchema } from '@ra/core/env';

const env = parseEnv(workerEnvSchema);
console.log(`${PRODUCT_NAME} worker starting (concurrency ${env.WORKER_CONCURRENCY})`);
