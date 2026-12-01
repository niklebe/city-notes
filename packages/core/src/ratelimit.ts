// @feature Platform Infrastructure (platform-infrastructure)
// @feature Feedback Board (feedback-board)
// Redis sliding-window rate limiter (design.md D13/D14), keyed per client IP. Each event is a
// sorted-set member scored by its timestamp; the window is trimmed on every call. The Lua
// scripts make check-and-record atomic under concurrent requests.
import { randomUUID } from 'node:crypto';
import type { Redis } from 'ioredis';

export type RateLimitRule = { name: string; limit: number; windowMs: number };
export type RateLimitResult = { allowed: boolean; count: number; retryAfterMs: number };

export const RULES = {
  ownerSignIn: { name: 'signin', limit: 5, windowMs: 15 * 60_000 },
  suggestionSubmit: { name: 'suggest', limit: 3, windowMs: 60 * 60_000 },
  vote: { name: 'vote', limit: 60, windowMs: 60 * 60_000 },
} as const satisfies Record<string, RateLimitRule>;

// KEYS[1]=zset ARGV: now, window, limit, member, record(1|0)
const SCRIPT = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
local count = redis.call('ZCARD', key)
if count >= limit then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  local retry = window
  if oldest[2] then retry = tonumber(oldest[2]) + window - now end
  return {0, count, retry}
end
if ARGV[5] == '1' then
  redis.call('ZADD', key, now, ARGV[4])
  redis.call('PEXPIRE', key, window)
  count = count + 1
end
return {1, count, 0}
`;

export function createRateLimiter(redis: Redis, prefix = 'rl') {
  const key = (rule: RateLimitRule, subject: string) => `${prefix}:${rule.name}:${subject}`;

  async function run(rule: RateLimitRule, subject: string, record: boolean, now: number) {
    const [ok, count, retry] = (await redis.eval(
      SCRIPT,
      1,
      key(rule, subject),
      now,
      rule.windowMs,
      rule.limit,
      `${now}:${randomUUID()}`,
      record ? '1' : '0',
    )) as [number, number, number];
    return { allowed: ok === 1, count, retryAfterMs: Math.max(0, retry) } satisfies RateLimitResult;
  }

  return {
    /** Is another event allowed right now? Records nothing. */
    check: (rule: RateLimitRule, subject: string, now = Date.now()) =>
      run(rule, subject, false, now),
    /** Record an event if allowed (check-and-record, atomic). */
    consume: (rule: RateLimitRule, subject: string, now = Date.now()) =>
      run(rule, subject, true, now),
    /** Record an event unconditionally (e.g. a failed sign-in). */
    async hit(rule: RateLimitRule, subject: string, now = Date.now()) {
      await redis
        .multi()
        .zadd(key(rule, subject), now, `${now}:${randomUUID()}`)
        .pexpire(key(rule, subject), rule.windowMs)
        .exec();
    },
  };
}

export type RateLimiter = ReturnType<typeof createRateLimiter>;
