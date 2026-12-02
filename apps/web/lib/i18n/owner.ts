// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// The Owner catalogues. Separate from index.ts so public pages do not ship them.
import { siteCopy, type SiteCopy } from './copy';
import type { Locale } from './locales';
import { ownerEl } from './messages/owner.el';
import { ownerEn, type OwnerMessages } from './messages/owner.en';

export type { OwnerMessages };

const CATALOGUES: Record<string, (copy: SiteCopy) => OwnerMessages> = { el: ownerEl, en: ownerEn };

/** The languages with an Owner catalogue. */
export const OWNER_CATALOGUE_LANGUAGES = Object.keys(CATALOGUES);

const built = new Map<Locale, OwnerMessages>();

export function ownerMessages(locale: Locale): OwnerMessages {
  let m = built.get(locale);
  if (!m) built.set(locale, (m = CATALOGUES[locale]!(siteCopy(locale))));
  return m;
}
