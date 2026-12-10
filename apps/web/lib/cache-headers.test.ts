// @feature Owner Dashboard (owner-dashboard)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match';
import { describe, expect, it } from 'vitest';
import { CACHE_PRIVATE, cacheRules, ownerPagePath } from './cache-headers';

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
  it('never gives an Owner or write path a public Cache-Control', () => {
    for (const path of OWNER_AND_WRITE_PATHS) {
      const applicable = CACHE_RULES.filter((r) => matches(r.source, path));
      expect(applicable.length, path).toBeGreaterThan(0);
      for (const rule of applicable) expect(rule.value, path).toBe(CACHE_PRIVATE);
    }
  });
  it('tells the service worker which paths are Owner pages', () => {
    for (const path of OWNER_PAGES) expect(path).toMatch(OWNER_PAGE_PATH);
    for (const path of ['/el', '/en/feedback', '/el/ownership', '/en/notes/owner'])
      expect(path).not.toMatch(OWNER_PAGE_PATH);
  });
});
