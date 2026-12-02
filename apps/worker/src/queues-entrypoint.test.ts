// @feature Platform Infrastructure (platform-infrastructure)
// The queue dashboard's entrypoint (docker/queues-entrypoint.sh), run with a stub `bull-board`.
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const script = path.resolve(import.meta.dirname, '../../../docker/queues-entrypoint.sh');
const valid = {
  REDIS_URL: 'redis://:redis-secret@redis:6379',
  BULL_BOARD_USER: 'owner',
  BULL_BOARD_PASSWORD: 'p'.repeat(32),
};

let bin: string;
beforeAll(() => {
  bin = mkdtempSync(path.join(tmpdir(), 'queues-entrypoint-'));
  const stub = path.join(bin, 'bull-board');
  writeFileSync(stub, '#!/bin/sh\necho "args: $*"\necho "redis: $BULL_BOARD_REDIS_URL"\n');
  chmodSync(stub, 0o755);
});
afterAll(() => rmSync(bin, { recursive: true, force: true }));

function run(env: Record<string, string | undefined>, args: string[] = []) {
  return spawnSync('sh', [script, ...args], {
    env: { PATH: `${bin}:/usr/bin:/bin`, ...env } as NodeJS.ProcessEnv,
    encoding: 'utf8',
  });
}

describe('queue dashboard entrypoint', () => {
  it.each(['REDIS_URL', 'BULL_BOARD_USER', 'BULL_BOARD_PASSWORD'])(
    'refuses to start without %s',
    (name) => {
      for (const value of [undefined, '']) {
        const res = run({ ...valid, [name]: value });
        expect(res.status).toBe(1);
        expect(res.stderr).toContain(`${name} is not set`);
        expect(res.stdout).toBe('');
      }
    },
  );

  it('refuses a 31-character password', () => {
    const res = run({ ...valid, BULL_BOARD_PASSWORD: 'p'.repeat(31) });
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('at least 32 characters');
    expect(res.stdout).toBe('');
  });

  it('starts read-only with the Redis URL in the environment, not the arguments', () => {
    const res = run(valid, ['--board-title', 'Queues']);
    expect(res.status).toBe(0);
    expect(res.stdout).toBe(`args: --read-only --board-title Queues\nredis: ${valid.REDIS_URL}\n`);
  });
});
