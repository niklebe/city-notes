// @feature City Configuration (city-configuration)
// @feature Legal Notices (legal-notices)
// The copy of one Site Language that comes from the City Entry; the catalogues are built with it.
// A language's own catalogue never names a city, and copy that would need inflecting is written
// whole in the entry.
import type { City } from '@city-notes/core/city';
import { city as served } from '../city';
import type { Locale } from './locales';

export function siteCopy(locale: Locale, city: City = served) {
  const text = (values: Record<string, string>) => values[locale]!;
  return {
    name: text(city.siteName),
    /** Index of the letter of `name` the plate sets in red; undefined when the name has none. */
    nameAccent: city.siteNameAccent?.[locale],
    tagline: text(city.text.tagline),
    cityName: text(city.text.cityName),
    outOfArea: text(city.text.outOfArea),
    outOfAreaWarning: text(city.text.outOfAreaWarning),
    timeZoneNote: text(city.text.timeZoneNote),
    /** Undefined for a city without boundary data. */
    placesCredit: city.places && city.text.placesCredit?.[locale],
    /** The operator details of the privacy-and-contact page (ADR 0033). */
    controller: city.legal.controller,
    contactEmail: city.legal.contactEmail,
    authorityName: text(city.legal.authority.name),
    authorityUrl: city.legal.authority.url,
  };
}

export type SiteCopy = ReturnType<typeof siteCopy>;
