// @feature City Note Places (city-note-places)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
// How a City Note's places and street address read in one language. The City of Athens' names
// arrive in the source's capitals ("ΕΞΑΡΧΕΙΑ"); CSS shows them as small caps.
import type { PublicCityNote, WallTile } from '@city-notes/core/browse/queries';
import type { PlaceLevel } from '@city-notes/core/browse/filters';
import { pick, type Locale } from './i18n';

type LocalNames = Pick<
  WallTile,
  | 'neighbourhoodNameEl'
  | 'neighbourhoodNameEn'
  | 'quarterNameEl'
  | 'quarterNameEn'
  | 'municipalityNameEl'
  | 'municipalityNameEn'
>;

/** The most local place known: the Neighbourhood, else the Quarter, else the Municipality. */
export function placeName(locale: Locale, t: LocalNames): string {
  return (
    pick(locale, { el: t.neighbourhoodNameEl, en: t.neighbourhoodNameEn }) ||
    pick(locale, { el: t.quarterNameEl, en: t.quarterNameEn }) ||
    pick(locale, { el: t.municipalityNameEl, en: t.municipalityNameEn })
  );
}

/** "Spyrou Trikoupi 12, 106 83"; empty when there is no street. */
export function addressLine(
  locale: Locale,
  n: Pick<
    PublicCityNote,
    'addressRoadEl' | 'addressRoadEn' | 'addressHouseNumber' | 'addressPostcode'
  >,
): string {
  const road = pick(locale, { el: n.addressRoadEl, en: n.addressRoadEn });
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
    ['neighbourhood', n.neighbourhoodSlug, n.neighbourhoodNameEl, n.neighbourhoodNameEn],
    ['quarter', n.quarterSlug, n.quarterNameEl, n.quarterNameEn],
    ['district', n.districtSlug, n.districtNameEl, n.districtNameEn],
    ['municipality', n.municipalitySlug, n.municipalityNameEl, n.municipalityNameEn],
  ] as const;
  return levels.flatMap(([level, slug, el, en]) =>
    slug ? [{ level, slug, name: pick(locale, { el, en }) }] : [],
  );
}
