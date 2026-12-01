// @feature Platform Infrastructure (platform-infrastructure)
import 'server-only';
import { Redis } from 'ioredis';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raRedis?: Redis };

/** One shared connection per server process (survives dev hot reloads). */
export function redis(): Redis {
  g.__raRedis ??= new Redis(serverEnv().REDIS_URL, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
  });
  return g.__raRedis;
}
