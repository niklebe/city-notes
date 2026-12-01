// @feature Platform Infrastructure (platform-infrastructure)
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { verifyOwnerSession } from './auth';
import { attemptOwnerSignIn } from './owner-signin';
import { createRateLimiter } from './ratelimit';
import { startRedis } from './testing/redis';

let r: Awaited<ReturnType<typeof startRedis>>;
beforeAll(async () => {
  r = await startRedis();
});
afterAll(async () => r?.stop());

const KEY = 's'.repeat(32);
const deps = () => ({
  limiter: createRateLimiter(r.redis, `signin-${Math.random()}`),
  ownerSecret: 'correct horse battery',
  ownerSecretVersion: 3,
  sessionKey: KEY,
});

describe('Owner sign-in', () => {
  it('issues a valid session for the correct secret', async () => {
    const res = await attemptOwnerSignIn(
      { secret: 'correct horse battery', clientIp: '1.1.1.1' },
      deps(),
    );
    expect(res.ok).toBe(true);
    if (res.ok) expect(verifyOwnerSession(res.token, KEY, 3)).toBe(true);
  });

  it('rejects a wrong secret', async () => {
    const res = await attemptOwnerSignIn({ secret: 'nope', clientIp: '1.1.1.1' }, deps());
    expect(res).toEqual({ ok: false, reason: 'wrong-secret' });
  });

  it('throttles the 6th attempt, even with the correct secret', async () => {
    const d = deps();
    for (let i = 0; i < 5; i++) {
      expect((await attemptOwnerSignIn({ secret: 'nope', clientIp: '2.2.2.2' }, d)).ok).toBe(false);
    }
    const sixth = await attemptOwnerSignIn(
      { secret: 'correct horse battery', clientIp: '2.2.2.2' },
      d,
    );
    expect(sixth).toMatchObject({ ok: false, reason: 'throttled' });
  });

  it('a session issued before a version bump no longer grants access', async () => {
    const res = await attemptOwnerSignIn(
      { secret: 'correct horse battery', clientIp: '3.3.3.3' },
      deps(),
    );
    if (!res.ok) throw new Error('expected success');
    expect(verifyOwnerSession(res.token, KEY, 4)).toBe(false);
  });
});
