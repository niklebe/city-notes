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
  it('refuses past the limit without recording, per client, until the window passes', async () => {
    const rl = createRateLimiter(r.redis, 'rl-test-1');
    const rule = { name: 'five', limit: 5, windowMs: 15 * 60_000 };
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect((await rl.consume(rule, '203.0.113.7', t0 + i)).allowed).toBe(true);
    }
    const sixth = await rl.check(rule, '203.0.113.7', t0 + 10);
    expect(sixth.allowed).toBe(false);
    expect(sixth.retryAfterMs).toBeGreaterThan(14 * 60_000);
    expect((await rl.check(rule, '198.51.100.2', t0 + 10)).allowed).toBe(true);
    expect((await rl.check(rule, '203.0.113.7', t0 + 15 * 60_000 + 5)).allowed).toBe(true);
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
