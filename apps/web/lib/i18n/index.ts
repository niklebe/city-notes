// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// Message catalogues and locale-aware picks of generated text (Caption, Joke: the `_el` or
// `_en` field). Plain objects so both server and client components can use them.
import { el } from './messages/el';
import { en, type Messages } from './messages/en';
import type { Locale } from './locales';

export * from './locales';
export type { Messages };

const CATALOGUES: Record<Locale, Messages> = { el, en };

/** The languages with a public interface catalogue. */
export const CATALOGUE_LANGUAGES = Object.keys(CATALOGUES);

export function messages(locale: Locale): Messages {
  return CATALOGUES[locale];
}

/** `pick(locale, { el: 'Γεια', en: 'Hi' })`; falls back to the other language when empty. */
export function pick(
  locale: Locale,
  v: { el: string | null | undefined; en: string | null | undefined },
): string {
  const first = locale === 'el' ? v.el : v.en;
  const other = locale === 'el' ? v.en : v.el;
  return first || other || '';
}

const INTL_LOCALE: Record<Locale, string> = { el: 'el-GR', en: 'en-GB' };

export function formatDate(locale: Locale, d: Date | string): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Athens',
  }).format(new Date(d));
}

export function formatDateTime(locale: Locale, d: Date | string): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'Europe/Athens',
  }).format(new Date(d));
}

/** The time of day on this device, for things that happened on it. */
export function formatTime(locale: Locale, ms: number): string {
  return new Date(ms).toLocaleTimeString(INTL_LOCALE[locale]);
}
