// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Analysis (city-note-analysis)
// @feature Legal Notices (legal-notices)
// The one caption a City Note shows (ADR 0025).
import { pick, type Locale } from './i18n';

type Texts = Record<string, string | null | undefined> | null;

/**
 * The Owner's Override of the Caption in this language, else the Remark as written, else the
 * generated Caption (`caption` may already have the Overrides merged in).
 */
export function shownCaption(
  locale: Locale,
  note: { captionOverride: Texts; remark: string | null; caption: Texts },
): string {
  return note.captionOverride?.[locale] || note.remark || pick(locale, note.caption);
}

/**
 * Where the shown caption comes from, by the same order as `shownCaption`: only a `generated` one
 * was written by the Analysis and carries the AI label (ADR 0033).
 */
export function captionSource(
  locale: Locale,
  note: { captionOverride: Texts; remark: string | null },
): 'override' | 'remark' | 'generated' {
  if (note.captionOverride?.[locale]) return 'override';
  if (note.remark) return 'remark';
  return 'generated';
}
