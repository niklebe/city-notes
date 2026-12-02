// @feature Platform Infrastructure (platform-infrastructure)
import { describe, expect, it } from 'vitest';
import { CACHE_PRIVATE, CACHE_RULES, nextHeaders, privateNoStore } from './cache-headers';

/** Minimal matcher for the path-to-regexp patterns used in CACHE_RULES. */
function matches(source: string, path: string): boolean {
  const re = source
    .replace(/:locale\(([^)]+)\)/g, '($1)')
    .replace(/\/:path\*/g, '(?:/.*)?')
    .replace(/:[a-z]+/g, '[^/]+');
  return new RegExp(`^${re}$`).test(path);
}

const OWNER_AND_WRITE_PATHS = [
  '/',
  '/owner',
  '/owner/sign-in',
  '/owner/review',
  '/owner/review/0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b',
  '/api/owner/notes/x/override',
  '/api/upload',
  '/api/auth/sign-in/email',
  '/api/auth/get-session',
  '/api/feedback/suggestions',
  '/api/feedback/votes',
  '/api/internal/revalidate',
];

describe('cache rules', () => {
  it.each(OWNER_AND_WRITE_PATHS)('%s never gets a public Cache-Control', (path) => {
    const applicable = CACHE_RULES.filter((r) => matches(r.source, path));
    expect(applicable.length).toBeGreaterThan(0);
    for (const rule of applicable) {
      expect(rule.value).toBe(CACHE_PRIVATE);
      expect(rule.value).not.toMatch(/public|s-maxage/);
    }
  });

  it('marks public pages short-lived and image variants immutable', () => {
    const pub = CACHE_RULES.filter((r) => matches(r.source, '/el/note/abc'));
    expect(pub.map((r) => r.value)).toEqual(['public, s-maxage=60, stale-while-revalidate=300']);
    const img = CACHE_RULES.filter((r) => matches(r.source, '/img/abc/800.webp'));
    expect(img.map((r) => r.value)).toEqual(['public, max-age=31536000, immutable']);
  });

  it('privateNoStore overrides any earlier Cache-Control', () => {
    expect(privateNoStore({ 'Cache-Control': 'public, max-age=60' }).get('Cache-Control')).toBe(
      CACHE_PRIVATE,
    );
  });

  it('leaves /img to its route handler so a 404 is never made immutable', () => {
    expect(nextHeaders().map((h) => h.source)).not.toContain('/img/:path*');
    expect(nextHeaders()).toHaveLength(CACHE_RULES.length - 1);
  });
});
