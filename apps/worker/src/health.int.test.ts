// @feature Platform Infrastructure (platform-infrastructure)
import type { AddressInfo } from 'node:net';
import { Redis } from 'ioredis';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startPostgis } from '@city-notes/core/testing/postgres';
import { startRedis } from '@city-notes/core/testing/redis';
import { startHealthServer } from './health';

let pgc: Awaited<ReturnType<typeof startPostgis>>;
let r: Awaited<ReturnType<typeof startRedis>>;
let pool: pg.Pool;
beforeAll(async () => {
  [pgc, r] = await Promise.all([startPostgis(), startRedis()]);
  pool = new pg.Pool({ connectionString: pgc.getConnectionUri() });
});
afterAll(async () => {
  await pool?.end();
  await Promise.all([pgc?.stop(), r?.stop()]);
});

async function probe(redis: Redis) {
  const server = startHealthServer(0, { redis, pool });
  await new Promise((ok) => server.once('listening', ok));
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://127.0.0.1:${port}/health`);
  server.close();
  return { status: res.status, body: await res.json() };
}

describe('worker health check', () => {
  it('passes when Redis and Postgres answer', async () => {
    expect(await probe(r.redis)).toEqual({
      status: 200,
      body: { ok: true, redis: true, postgres: true },
    });
  });

  it('fails when Redis is unreachable', async () => {
    const dead = new Redis('redis://127.0.0.1:1', {
      lazyConnect: true,
      maxRetriesPerRequest: 0,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    });
    const res = await probe(dead);
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ ok: false, redis: false, postgres: true });
    dead.disconnect();
  });
});
