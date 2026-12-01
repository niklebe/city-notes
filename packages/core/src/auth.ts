// @feature Platform Infrastructure (platform-infrastructure)
// Owner authentication primitives (design.md D13): a shared secret compared in constant time,
// and an HMAC-signed session token {v, iat}. Bumping OWNER_SECRET_VERSION invalidates every
// token issued under an older version.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const OWNER_COOKIE = 'ra_owner';
/** About one year (spec: "valid for about one year"). */
export const OWNER_SESSION_MAX_AGE_S = 365 * 24 * 60 * 60;

type SessionPayload = { v: number; iat: number };

function sha256(s: string): Buffer {
  return createHash('sha256').update(s, 'utf8').digest();
}

/** Constant-time comparison (hashing first makes lengths equal). */
export function secretMatches(candidate: string, secret: string): boolean {
  return timingSafeEqual(sha256(candidate), sha256(secret));
}

function hmac(data: string, key: string): string {
  return createHmac('sha256', key).update(data).digest('base64url');
}

export function signOwnerSession(version: number, key: string, now = Date.now()): string {
  const payload: SessionPayload = { v: version, iat: Math.floor(now / 1000) };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${hmac(body, key)}`;
}

/** True only for an untampered token of the current version that has not expired. */
export function verifyOwnerSession(
  token: string | undefined,
  key: string,
  currentVersion: number,
  now = Date.now(),
): boolean {
  if (!token) return false;
  const [body, sig] = token.split('.');
  if (!body || !sig) return false;
  const expected = Buffer.from(hmac(body, key));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  let payload: SessionPayload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return false;
  }
  if (payload.v !== currentVersion) return false;
  const ageS = Math.floor(now / 1000) - payload.iat;
  return ageS >= 0 && ageS <= OWNER_SESSION_MAX_AGE_S;
}
