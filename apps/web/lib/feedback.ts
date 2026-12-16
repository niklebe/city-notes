// @feature Feedback Board (feedback-board)
// @feature City Note Reports (city-note-reports)
// Server wiring for the feedback board: the anonymous voter id cookie (random, first-party,
// HttpOnly, one year; no personal data), the Turnstile verifier and the rate limiter.
import 'server-only';
import { randomUUID } from 'node:crypto';
import { createTurnstileVerifier, isUuid } from '@city-notes/core/feedback';
import { createRateLimiter } from '@city-notes/core/ratelimit';
import { database } from './db';
import { serverEnv } from './env';
import { readyRedis } from './redis';

export const VOTER_COOKIE = 'cn_voter';
const VOTER_MAX_AGE_S = 365 * 24 * 60 * 60;
export const SUGGESTIONS_TAG = 'suggestions';

export async function feedbackDeps() {
  const env = serverEnv();
  return {
    db: database().db,
    limiter: createRateLimiter(await readyRedis()),
    verify: createTurnstileVerifier(env.TURNSTILE_SECRET_KEY),
    ipSalt: env.IP_HASH_SALT,
  };
}

function readCookie(request: Request, name: string): string | undefined {
  return request.headers
    .get('cookie')
    ?.split(';')
    .map((c) => c.trim().split('='))
    .find(([k]) => k === name)?.[1];
}

/** The browser's voter id, and whether it is new (and so must be set on the response). */
export function voterId(request: Request): { id: string; isNew: boolean } {
  const existing = readCookie(request, VOTER_COOKIE);
  return isUuid(existing) ? { id: existing, isNew: false } : { id: randomUUID(), isNew: true };
}

export function voterCookieHeader(id: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${VOTER_COOKIE}=${id}; Path=/; Max-Age=${VOTER_MAX_AGE_S}; HttpOnly; SameSite=Lax${secure}`;
}
