// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// Message catalogues and locale-aware picks of generated text (Caption, Joke: the `_el` or
// `_en` field). Plain objects so both server and client components can use them.
import { el } from './messages/el';
import { en, type Messages } from './messages/en';
import type { Locale } from './locales';

export * from './locales';
export type { Messages };

const CATALOGUES: Record<Locale, Messages> = { el, en };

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

export function formatDate(locale: Locale, d: Date | string): string {
  return new Intl.DateTimeFormat(locale === 'el' ? 'el-GR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Athens',
  }).format(new Date(d));
}
