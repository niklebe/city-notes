// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRateLimiter, RULES } from './ratelimit';
import { startRedis } from './testing/redis';

let r: Awaited<ReturnType<typeof startRedis>>;
beforeAll(async () => {
  r = await startRedis();
});
afterAll(async () => r?.stop());

describe('sliding-window rate limiter', () => {
  it('throttles the 6th sign-in attempt within 15 minutes, then frees up', async () => {
    const rl = createRateLimiter(r.redis, 'rl-test-1');
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect((await rl.check(RULES.ownerSignIn, '203.0.113.7', t0 + i)).allowed).toBe(true);
      await rl.hit(RULES.ownerSignIn, '203.0.113.7', t0 + i);
    }
    const sixth = await rl.check(RULES.ownerSignIn, '203.0.113.7', t0 + 10);
    expect(sixth.allowed).toBe(false);
    expect(sixth.retryAfterMs).toBeGreaterThan(14 * 60_000);
    // another client is unaffected
    expect((await rl.check(RULES.ownerSignIn, '198.51.100.2', t0 + 10)).allowed).toBe(true);
    // after the window passes the client may try again
    expect((await rl.check(RULES.ownerSignIn, '203.0.113.7', t0 + 15 * 60_000 + 5)).allowed).toBe(
      true,
    );
  });

  it('consume() refuses a fourth Suggestion within an hour', async () => {
    const rl = createRateLimiter(r.redis, 'rl-test-2');
    const results = [];
    for (let i = 0; i < 4; i++)
      results.push((await rl.consume(RULES.suggestionSubmit, 'ip', 5_000 + i)).allowed);
    expect(results).toEqual([true, true, true, false]);
  });

  it('is atomic under concurrent consumes', async () => {
    const rl = createRateLimiter(r.redis, 'rl-test-3');
    const all = await Promise.all(
      Array.from({ length: 20 }, () => rl.consume(RULES.suggestionSubmit, 'burst', 9_000)),
    );
    expect(all.filter((x) => x.allowed)).toHaveLength(3);
  });
});
