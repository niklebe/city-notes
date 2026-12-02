// @feature City Note Places (city-note-places)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// How a City Note's places and street address read in one language. Some sources write names in
// capitals ("ΕΞΑΡΧΕΙΑ"); CSS shows them as small caps.
import type { PublicCityNote, WallTile } from '@city-notes/core/browse/queries';
import type { PlaceLevel } from '@city-notes/core/browse/filters';
import { city } from './city';
import { pick, type Locale } from './i18n';

type PlaceNames = Pick<WallTile, 'neighbourhoodNames' | 'quarterNames' | 'municipalityNames'>;

/** The most local place known: the Neighbourhood, else the Quarter, else the Municipality. */
export function placeName(locale: Locale, t: PlaceNames): string {
  return (
    pick(locale, t.neighbourhoodNames) ||
    pick(locale, t.quarterNames) ||
    pick(locale, t.municipalityNames)
  );
}

/**
 * "Spyrou Trikoupi 12, 106 83"; empty when there is no street. The local script is shown in the
 * city's local language and Latin script otherwise, each falling back to the other.
 */
export function addressLine(
  locale: Locale,
  n: Pick<
    PublicCityNote,
    'addressRoadLocal' | 'addressRoadLatin' | 'addressHouseNumber' | 'addressPostcode'
  >,
  localLanguage = city.localLanguage,
): string {
  const [first, second] =
    locale === localLanguage
      ? [n.addressRoadLocal, n.addressRoadLatin]
      : [n.addressRoadLatin, n.addressRoadLocal];
  const road = first || second;
  if (!road) return '';
  const street = [road, n.addressHouseNumber].filter(Boolean).join(' ');
  return [street, n.addressPostcode].filter(Boolean).join(', ');
}

/** The places a City Note has, from the most local up, each with the slug that filters by it. */
export function notePlaces(
  locale: Locale,
  n: PublicCityNote,
): Array<{ level: PlaceLevel; slug: string; name: string }> {
  const levels = [
    ['neighbourhood', n.neighbourhoodSlug, n.neighbourhoodNames],
    ['quarter', n.quarterSlug, n.quarterNames],
    ['district', n.districtSlug, n.districtNames],
    ['municipality', n.municipalitySlug, n.municipalityNames],
  ] as const;
  return levels.flatMap(([level, slug, names]) =>
    slug ? [{ level, slug, name: pick(locale, names) }] : [],
  );
}
