// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Message catalogues, one per supported language, and locale-aware picks of generated text
// (Caption, Joke, names). Plain data and functions so both server and client components can use
// them.
import { city } from '../city';
import { siteCopy, type SiteCopy } from './copy';
import { el } from './messages/el';
import { en, type Messages } from './messages/en';
import { SITE, type Locale } from './locales';

export * from './locales';
export type { Messages };

const CATALOGUES: Record<string, (copy: SiteCopy) => Messages> = { el, en };

/** The languages with a public interface catalogue. */
export const CATALOGUE_LANGUAGES = Object.keys(CATALOGUES);

const built = new Map<Locale, Messages>();

export function messages(locale: Locale): Messages {
  let m = built.get(locale);
  if (!m) built.set(locale, (m = CATALOGUES[locale]!(siteCopy(locale))));
  return m;
}

/**
 * The text of `values` (by language code) in the locale, else in the default Site Language, else
 * in any language that has it.
 */
export function pick(
  locale: Locale,
  values: Record<string, string | null | undefined> | null | undefined,
  site = SITE,
): string {
  if (!values) return '';
  const order = [locale, site.defaultLanguage, ...site.languages, ...Object.keys(values)];
  const found = order.find((l) => values[l]);
  return found ? values[found]! : '';
}

/** BCP 47 tag of a Site Language. */
export const intlLocale = (locale: Locale) => city.languageDefs[locale]?.intlLocale ?? locale;

export function formatDate(locale: Locale, d: Date | string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: city.timeZone,
  }).format(new Date(d));
}

export function formatDateTime(locale: Locale, d: Date | string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: city.timeZone,
  }).format(new Date(d));
}

/** The time of day on this device, for things that happened on it. */
export function formatTime(locale: Locale, ms: number): string {
  return new Date(ms).toLocaleTimeString(intlLocale(locale));
}
