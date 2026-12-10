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
  it('consume() refuses a fourth Suggestion within an hour', async () => {
    const rl = createRateLimiter(r.redis, 'rl-test-2');
    const results = [];
    for (let i = 0; i < 4; i++)
      results.push((await rl.consume(RULES.suggestionSubmit, 'ip', 5_000 + i)).allowed);
    expect(results).toEqual([true, true, true, false]);
  });
});
