// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
import 'server-only';
import { Redis } from 'ioredis';
import { serverEnv } from './env';

const g = globalThis as unknown as { __raRedis?: Redis };

/**
 * One shared connection per server process (survives dev hot reloads). The offline queue is off so
 * a Redis outage fails fast instead of hanging requests; callers that run commands use
 * `readyRedis()` so the first request after start-up waits for the initial connection.
 */
export function redis(): Redis {
  g.__raRedis ??= new Redis(serverEnv().REDIS_URL, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
  });
  return g.__raRedis;
}

/** The shared connection once it is ready (waits up to `timeoutMs`, then rejects). */
export async function readyRedis(timeoutMs = 3000): Promise<Redis> {
  const r = redis();
  if (r.status === 'ready') return r;
  await new Promise<void>((resolve, reject) => {
    const done = (err?: Error) => {
      clearTimeout(timer);
      r.off('ready', onReady);
      if (err) reject(err);
      else resolve();
    };
    const onReady = () => done();
    const timer = setTimeout(() => done(new Error('Redis is not reachable')), timeoutMs);
    r.once('ready', onReady);
  });
  return r;
}
