// @feature Owner Dashboard (owner-dashboard)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match';
import { describe, expect, it } from 'vitest';
import {
  CACHE_PRIVATE,
  CACHE_PUBLIC,
  cacheRules,
  nextHeaders,
  ownerPagePath,
  privateNoStore,
  startPath,
} from './cache-headers';

/** Next's own matcher for `headers()` sources. */
const matches = (source: string, path: string) =>
  getPathMatch(source, { strict: true, removeUnnamedParams: true })(path) !== false;

const LANGUAGES = ['el', 'en'];
const CACHE_RULES = cacheRules(LANGUAGES);
const OWNER_PAGE_PATH = ownerPagePath(LANGUAGES);

const OWNER_PAGES = [
  '',
  '/sign-in',
  '/capture',
  '/review',
  '/review/0b6f2a3e-4c1d-4e8f-9a7b-2c3d4e5f6a7b',
  '/feedback',
].flatMap((page) => ['', '/el', '/en'].map((prefix) => `${prefix}/owner${page}`));

const OWNER_AND_WRITE_PATHS = [
  '/',
  '/start',
  '/el/start',
  '/en/start',
  ...OWNER_PAGES,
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

  it.each(['/el', '/en', '/el/feedback', '/en/notes/abc', '/el/ownership', '/en/notes/owner'])(
    'marks the public page %s short-lived',
    (path) => {
      const pub = CACHE_RULES.filter((r) => matches(r.source, path));
      expect(pub.map((r) => r.value)).toEqual([CACHE_PUBLIC]);
    },
  );

  it('tells the service worker which paths are Owner pages', () => {
    for (const path of OWNER_PAGES) expect(path).toMatch(OWNER_PAGE_PATH);
    for (const path of ['/el', '/en/feedback', '/el/ownership', '/en/notes/owner'])
      expect(path).not.toMatch(OWNER_PAGE_PATH);
  });

  it('tells the service worker which paths are the start address', () => {
    for (const path of ['/start', '/el/start', '/en/start'])
      expect(path).toMatch(startPath(LANGUAGES));
    for (const path of ['/el', '/el/notes/start', '/el/started'])
      expect(path).not.toMatch(startPath(LANGUAGES));
  });

  it('marks image variants immutable', () => {
    const img = CACHE_RULES.filter((r) => matches(r.source, '/img/abc/800.webp'));
    expect(img.map((r) => r.value)).toEqual(['public, max-age=31536000, immutable']);
  });

  it('privateNoStore overrides any earlier Cache-Control', () => {
    expect(privateNoStore({ 'Cache-Control': 'public, max-age=60' }).get('Cache-Control')).toBe(
      CACHE_PRIVATE,
    );
  });

  it('leaves /img to its route handler so a 404 is never made immutable', () => {
    expect(nextHeaders(LANGUAGES).map((h) => h.source)).not.toContain('/img/:path*');
    expect(nextHeaders(LANGUAGES)).toHaveLength(CACHE_RULES.length - 1);
  });
});

describe.each([[['en']], [['nl', 'fr', 'de']]])('cache rules of a city with %s', (languages) => {
  const rules = cacheRules(languages);
  const applying = (path: string) =>
    rules.filter((r) => matches(r.source, path)).map((r) => r.value);

  it('caches public pages and never Owner pages, in each of its languages', () => {
    for (const l of languages) {
      expect(applying(`/${l}/feedback`)).toEqual([CACHE_PUBLIC]);
      expect(applying(`/${l}/owner/review`)).toEqual([CACHE_PRIVATE]);
      expect(`/${l}/owner/capture`).toMatch(ownerPagePath(languages));
    }
  });

  it('has no rule for a language it does not offer', () => {
    expect(applying('/ja')).toEqual([]);
  });
});
