// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// Two locales under /el and /en (design.md D16). The first visit is routed from Accept-Language;
// the Viewer's explicit choice is remembered in a cookie that wins over the header.
export const LOCALES = ['el', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** For a browser that asks for neither Greek nor English, English is the better guess. */
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'ra_locale';
export const LOCALE_COOKIE_MAX_AGE_S = 365 * 24 * 60 * 60;

export function isLocale(s: unknown): s is Locale {
  return typeof s === 'string' && (LOCALES as readonly string[]).includes(s);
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
): Locale {
  if (isLocale(cookie)) return cookie;
  return preferredLanguages(acceptLanguage).find(isLocale) ?? DEFAULT_LOCALE;
}

/** The same page in another locale: `/el/notes/x?q=1` -> `/en/notes/x?q=1`. */
export function switchLocalePath(pathname: string, search: string, to: Locale): string {
  const rest = pathname.replace(/^\/(el|en)(?=\/|$)/, '');
  return `/${to}${rest}${search}`;
}
