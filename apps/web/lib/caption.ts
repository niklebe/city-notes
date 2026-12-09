// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Analysis (city-note-analysis)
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
