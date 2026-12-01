// @feature Platform Infrastructure (platform-infrastructure)
import { describe, expect, it } from 'vitest';
import {
  OWNER_SESSION_MAX_AGE_S,
  secretMatches,
  signOwnerSession,
  verifyOwnerSession,
} from './auth';

const KEY = 'k'.repeat(32);

describe('Owner secret', () => {
  it('accepts the correct secret and rejects a wrong one', () => {
    expect(secretMatches('open-sesame-123', 'open-sesame-123')).toBe(true);
    expect(secretMatches('open-sesame-124', 'open-sesame-123')).toBe(false);
    expect(secretMatches('', 'open-sesame-123')).toBe(false);
  });
});

describe('Owner session token', () => {
  it('verifies a fresh token of the current version', () => {
    expect(verifyOwnerSession(signOwnerSession(1, KEY), KEY, 1)).toBe(true);
  });

  it('is revoked when the secret version is bumped', () => {
    const old = signOwnerSession(1, KEY);
    expect(verifyOwnerSession(old, KEY, 2)).toBe(false);
  });

  it('rejects tampered, foreign-key and malformed tokens', () => {
    const token = signOwnerSession(1, KEY);
    const [body, sig] = token.split('.');
    const forged = Buffer.from(JSON.stringify({ v: 1, iat: 0 })).toString('base64url');
    expect(verifyOwnerSession(`${forged}.${sig}`, KEY, 1)).toBe(false);
    expect(verifyOwnerSession(token, 'x'.repeat(32), 1)).toBe(false);
    expect(verifyOwnerSession(body, KEY, 1)).toBe(false);
    expect(verifyOwnerSession(undefined, KEY, 1)).toBe(false);
  });

  it('expires after about a year', () => {
    const issued = Date.UTC(2026, 0, 1);
    const token = signOwnerSession(1, KEY, issued);
    expect(verifyOwnerSession(token, KEY, 1, issued + (OWNER_SESSION_MAX_AGE_S - 60) * 1000)).toBe(
      true,
    );
    expect(verifyOwnerSession(token, KEY, 1, issued + (OWNER_SESSION_MAX_AGE_S + 60) * 1000)).toBe(
      false,
    );
  });
});
