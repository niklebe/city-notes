// @feature Owner Interface Language (owner-interface-language)
// The Owner catalogues. Separate from index.ts so public pages do not ship them.
import type { Locale } from './locales';
import { ownerEl } from './messages/owner.el';
import { ownerEn, type OwnerMessages } from './messages/owner.en';

export type { OwnerMessages };

const CATALOGUES: Record<Locale, OwnerMessages> = { el: ownerEl, en: ownerEn };

/** The languages with an Owner catalogue. */
export const OWNER_CATALOGUE_LANGUAGES = Object.keys(CATALOGUES);

export function ownerMessages(locale: Locale): OwnerMessages {
  return CATALOGUES[locale];
}
