// @feature Platform Infrastructure (platform-infrastructure)
// The Owner sign-in decision: throttle check, constant-time secret check, then either a
// recorded failure or a signed session token. Only wrong attempts count toward the limit; once
// a client has 5 wrong attempts in 15 minutes, every attempt is refused until the window passes.
import { secretMatches, signOwnerSession } from './auth';
import { RULES, type RateLimiter } from './ratelimit';

export type SignInResult =
  | { ok: true; token: string }
  | { ok: false; reason: 'throttled'; retryAfterMs: number }
  | { ok: false; reason: 'wrong-secret' };

export async function attemptOwnerSignIn(
  input: { secret: string; clientIp: string },
  deps: {
    limiter: RateLimiter;
    ownerSecret: string;
    ownerSecretVersion: number;
    sessionKey: string;
    now?: number;
  },
): Promise<SignInResult> {
  const now = deps.now ?? Date.now();
  const gate = await deps.limiter.check(RULES.ownerSignIn, input.clientIp, now);
  if (!gate.allowed) return { ok: false, reason: 'throttled', retryAfterMs: gate.retryAfterMs };
  if (!secretMatches(input.secret, deps.ownerSecret)) {
    await deps.limiter.hit(RULES.ownerSignIn, input.clientIp, now);
    return { ok: false, reason: 'wrong-secret' };
  }
  return { ok: true, token: signOwnerSession(deps.ownerSecretVersion, deps.sessionKey, now) };
}
