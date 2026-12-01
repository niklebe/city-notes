// @feature Platform Infrastructure (platform-infrastructure)
// Readiness checks used by Coolify: Redis answers PING and Postgres answers SELECT 1, each
// within a short timeout. Any failure makes the check fail so Coolify restarts the container.
import type { Redis } from 'ioredis';
import type pg from 'pg';

export type HealthReport = { ok: boolean; redis: boolean; postgres: boolean };

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

export async function checkHealth(
  deps: { redis: Redis; pool: pg.Pool },
  timeoutMs = 2000,
): Promise<HealthReport> {
  const [redis, postgres] = await Promise.all([
    withTimeout(deps.redis.ping(), timeoutMs).then(
      (r) => r === 'PONG',
      () => false,
    ),
    withTimeout(deps.pool.query('select 1'), timeoutMs).then(
      () => true,
      () => false,
    ),
  ]);
  return { ok: redis && postgres, redis, postgres };
}
