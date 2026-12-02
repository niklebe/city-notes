// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { localeProxy, proxy } from '../../proxy';
import { pick } from './index';
import {
  isLocale,
  negotiateLocale,
  offlineLocale,
  preferredLanguages,
  switchLocalePath,
  toLocale,
} from './locales';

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

describe.each([
  { languages: ['en'], defaultLanguage: 'en' },
  { languages: ['el', 'en'], defaultLanguage: 'en' },
  { languages: ['nl', 'fr', 'de'], defaultLanguage: 'fr' },
])('a city with $languages', (site) => {
  const { languages, defaultLanguage } = site;
  const request = (path: string, headers: Record<string, string> = {}) =>
    new NextRequest(new URL(path, 'http://localhost:3000'), { headers });
  const target = (path: string, headers?: Record<string, string>) => {
    const location = localeProxy(site)(request(path, headers)).headers.get('location');
    return location && new URL(location).pathname;
  };

  it('offers exactly its languages', () => {
    for (const l of languages) expect(isLocale(l, site)).toBe(true);
    expect(isLocale('xx', site)).toBe(false);
    expect(toLocale('xx', site)).toBe(defaultLanguage);
  });

  it('lets a path in one of them through', () => {
    for (const l of languages) expect(target(`/${l}/feedback`)).toBeNull();
  });

  it('gives a browser asking for none of them the default', () => {
    expect(negotiateLocale('ja-JP', undefined, site)).toBe(defaultLanguage);
    expect(target('/', { 'accept-language': 'ja' })).toBe(`/${defaultLanguage}`);
  });

  it('treats a path in a language it does not offer as any other path, which is not found', () => {
    expect(target('/ja/feedback')).toBe(`/${defaultLanguage}/ja/feedback`);
  });

  it('switches between them keeping the page', () => {
    const to = languages.at(-1)!;
    expect(switchLocalePath(`/${languages[0]}/notes/a`, '', to, site)).toBe(`/${to}/notes/a`);
  });
});

describe('pick', () => {
  const site = { languages: ['nl', 'fr', 'de'], defaultLanguage: 'fr' };

  it('takes the active language, else the default, else any that has the text', () => {
    expect(pick('de', { de: 'drei', fr: 'trois' }, site)).toBe('drei');
    expect(pick('de', { nl: 'een', fr: 'trois' }, site)).toBe('trois');
    expect(pick('de', { de: '', nl: 'een' }, site)).toBe('een');
    // Text in a language the city no longer offers is still better than none.
    expect(pick('de', { it: 'uno' }, site)).toBe('uno');
    expect(pick('de', {}, site)).toBe('');
    expect(pick('de', null, site)).toBe('');
  });
});
