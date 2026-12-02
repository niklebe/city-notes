// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '../../proxy';
import { negotiateLocale, offlineLocale, preferredLanguages, switchLocalePath } from './locales';

describe('negotiateLocale', () => {
  it('sends a Greek browser to el', () => {
    expect(negotiateLocale('el-GR,el;q=0.9,en;q=0.8', undefined)).toBe('el');
  });
  it('respects q weights, not just order', () => {
    expect(preferredLanguages('en;q=0.5, el-GR;q=0.9, fr')).toEqual(['fr', 'el', 'en']);
    expect(negotiateLocale('en;q=0.5, el-GR;q=0.9', undefined)).toBe('el');
  });
  it('defaults to en for other languages or no header', () => {
    expect(negotiateLocale('fr-FR,de;q=0.7', undefined)).toBe('en');
    expect(negotiateLocale(null, undefined)).toBe('en');
  });
  it('lets the remembered choice win over the browser', () => {
    expect(negotiateLocale('el-GR', 'en')).toBe('en');
    expect(negotiateLocale('en-US', 'el')).toBe('el');
    expect(negotiateLocale('el-GR', 'xx')).toBe('el');
  });
});

describe('switchLocalePath', () => {
  it('keeps the page and the query', () => {
    expect(switchLocalePath('/el/notes/abc', '?q=1', 'en')).toBe('/en/notes/abc?q=1');
    expect(switchLocalePath('/en', '', 'el')).toBe('/el');
  });
});

describe('offlineLocale', () => {
  it('follows the address, then the remembered choice, then the browser', () => {
    expect(offlineLocale('/en/owner/capture', 'cn_locale=el', ['el-GR'])).toBe('en');
    expect(offlineLocale('/owner/capture', 'a=1; cn_locale=el', ['en-US'])).toBe('el');
    expect(offlineLocale('/owner/capture', '', ['el-GR', 'en'])).toBe('el');
    expect(offlineLocale('/~offline', '', ['fr'])).toBe('en');
  });
});

describe('proxy', () => {
  const req = (path: string, headers: Record<string, string> = {}) =>
    new NextRequest(new URL(path, 'http://localhost:3000'), { headers });

  it('redirects a Greek browser from / to /el, uncached', () => {
    const res = proxy(req('/', { 'accept-language': 'el-GR,el;q=0.9' }));
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get('location')!).pathname).toBe('/el');
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });

  it('uses the remembered cookie and keeps the path and query', () => {
    const res = proxy(
      req('/feedback?status=planned', { 'accept-language': 'el-GR', cookie: 'cn_locale=en' }),
    );
    const loc = new URL(res.headers.get('location')!);
    expect(loc.pathname + loc.search).toBe('/en/feedback?status=planned');
  });

  it.each(['/owner', '/owner/capture', '/owner/review?filter=failed'])(
    'redirects the Owner address %s to the locale, keeping path and query',
    (path) => {
      const res = proxy(req(path, { 'accept-language': 'el-GR' }));
      const loc = new URL(res.headers.get('location')!);
      expect(loc.pathname + loc.search).toBe(`/el${path}`);
      expect(res.headers.get('cache-control')).toBe('private, no-store');
    },
  );
});
