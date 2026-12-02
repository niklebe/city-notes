// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// The Site Languages of the city, each under its own prefix (/{code}). The first visit is routed
// from Accept-Language; the Viewer's explicit choice is remembered in a cookie that wins over the
// header.
import { city } from '../city';

/** A language code. Valid ones are the city's Site Languages. */
export type Locale = string;
export type SiteLanguages = { languages: readonly string[]; defaultLanguage: string };

export const SITE: SiteLanguages = city;
export const LOCALES: readonly Locale[] = SITE.languages;
export const DEFAULT_LOCALE: Locale = SITE.defaultLanguage;
export const LOCALE_COOKIE = 'cn_locale';
export const LOCALE_COOKIE_MAX_AGE_S = 365 * 24 * 60 * 60;

export function isLocale(s: unknown, site = SITE): s is Locale {
  return typeof s === 'string' && site.languages.includes(s);
}

/** The locale of a route segment or a Server Action argument; the default for anything else. */
export function toLocale(s: unknown, site = SITE): Locale {
  return isLocale(s, site) ? s : site.defaultLanguage;
}

/** Language tags from an Accept-Language header, best first ("el-GR;q=0.9" -> "el"). */
export function preferredLanguages(header: string | null | undefined): string[] {
  if (!header) return [];
  return header
    .split(',')
    .map((part, i) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split('-')[0] ?? '', weight, i };
    })
    .filter((x) => x.lang && x.lang !== '*' && Number.isFinite(x.weight) && x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i)
    .map((x) => x.lang);
}

/** The cookie (an explicit choice) first, then the browser's languages, then the default. */
export function negotiateLocale(
  acceptLanguage: string | null | undefined,
  cookie: string | null | undefined,
  site = SITE,
): Locale {
  if (isLocale(cookie, site)) return cookie;
  const wanted = preferredLanguages(acceptLanguage).find((l) => isLocale(l, site));
  return wanted ?? site.defaultLanguage;
}

/** The same page in another locale: `/el/notes/x?q=1` -> `/en/notes/x?q=1`. */
export function switchLocalePath(
  pathname: string,
  search: string,
  to: Locale,
  site = SITE,
): string {
  const [, first] = pathname.split('/');
  const rest = isLocale(first, site) ? pathname.slice(first.length + 1) : pathname;
  return `/${to}${rest}${search}`;
}

/**
 * The offline page's language: it is one unprefixed page, so it reads the address that was asked
 * for, else the remembered choice in `document.cookie`, else the browser's languages.
 */
export function offlineLocale(
  pathname: string,
  cookies: string,
  languages: readonly string[],
  site = SITE,
): Locale {
  const prefix = pathname.split('/')[1];
  if (isLocale(prefix, site)) return prefix;
  const remembered = cookies
    .split(';')
    .map((c) => c.trim().split('='))
    .find(([name]) => name === LOCALE_COOKIE)?.[1];
  return negotiateLocale(languages.join(','), remembered, site);
}
