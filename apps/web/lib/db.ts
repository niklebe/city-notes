// @feature Platform Infrastructure (platform-infrastructure)
import 'server-only';
import { createDb } from '@ra/core/db';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raDb?: ReturnType<typeof createDb> };

/** One shared pool per server process. */
export function database() {
  g.__raDb ??= createDb(serverEnv().DATABASE_URL);
  return g.__raDb;
}
