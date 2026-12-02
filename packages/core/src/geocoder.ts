// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Reverse geocoding through Nominatim (docs/vendor/nominatim/), the public server by default. Its
// usage policy binds every caller: at most 1 request per second, an identifying User-Agent,
// results stored rather than asked for twice, and OpenStreetMap attribution where shown.
// Answers are asked for in the city's local language, and in English only for names that need a
// Latin form.
import { z } from 'zod';
import type { AreaName } from './db/schema';
import { transliteratorFor } from './languages';

/** Shortest time between the starts of two requests of one geocoder. */
export const REQUEST_SPACING_MS = 1_100;
/** A house number is kept only when the matched address is this close to the Location. */
export const HOUSE_NUMBER_MAX_M = 40;

export type GeocodeAnswer = {
  roadLocal: string | null;
  roadLatin: string | null;
  houseNumber: string | null;
  postcode: string | null;
  quarter: AreaName | null;
  neighbourhood: AreaName | null;
  /** The answers as received; `en` is null when no English one was asked for. */
  raw: { local: unknown; en: unknown };
};

export type Geocoder = { reverse(lon: number, lat: number): Promise<GeocodeAnswer> };

export class GeocoderError extends Error {
  override name = 'GeocoderError';
}
/** HTTP 429: the provider asks us to stop for a while. */
export class GeocoderRateLimitError extends GeocoderError {
  override name = 'GeocoderRateLimitError';
}

const text = z.string().trim().min(1);
const placeSchema = z.object({
  lat: z.coerce.number(),
  lon: z.coerce.number(),
  address: z.object({
    house_number: text.optional(),
    road: text.optional(),
    pedestrian: text.optional(),
    square: text.optional(),
    neighbourhood: text.optional(),
    quarter: text.optional(),
    suburb: text.optional(),
    postcode: text.optional(),
  }),
});
/** The completed answer for a point with nothing there. */
const nothingSchema = z.object({ error: z.literal('Unable to geocode') });
const answerSchema = z.union([placeSchema, nothingSchema]);

type Place = z.infer<typeof placeSchema>;
type Address = Place['address'];

const road = (a: Address) => a.road ?? a.pedestrian ?? a.square;
const quarterOf = (a: Address) => a.quarter ?? a.suburb;
const NON_LATIN = /(?!\p{Script=Latin})\p{L}/u;
const isLatin = (name: string) => !NON_LATIN.test(name);

function metresBetween(aLon: number, aLat: number, bLon: number, bLat: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLon - aLon) * rad) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
}

export function createGeocoder(opts: {
  baseUrl: string;
  userAgent: string;
  /** The city's local language: the language of the first request. */
  localLanguage: string;
  fetch?: typeof fetch;
  /** Clock and timer, replaced in tests. */
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}): Geocoder {
  const fetchImpl = opts.fetch ?? fetch;
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const base = opts.baseUrl.endsWith('/') ? opts.baseUrl : `${opts.baseUrl}/`;
  let nextAt = 0;

  const transliterate = transliteratorFor(opts.localLanguage);
  /** The English name when it is in Latin script, else the local one if Latin or transliterable. */
  const latin = (local: string, en: string | undefined) =>
    en && isLatin(en) ? en : isLatin(local) ? local : (transliterate?.(local) ?? null);

  async function ask(lon: number, lat: number, language: string) {
    const wait = nextAt - now();
    if (wait > 0) await sleep(wait);
    nextAt = now() + REQUEST_SPACING_MS;
    const url = new URL('reverse', base);
    url.search = new URLSearchParams({
      format: 'jsonv2',
      zoom: '18',
      layer: 'address',
      addressdetails: '1',
      'accept-language': language,
      lat: String(lat),
      lon: String(lon),
    }).toString();
    const res = await fetchImpl(url, {
      headers: { 'User-Agent': opts.userAgent },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 429) throw new GeocoderRateLimitError('geocoder: rate limited (429)');
    if (res.status !== 200) throw new GeocoderError(`geocoder: HTTP ${res.status}`);
    const raw: unknown = await res.json().catch(() => undefined);
    const parsed = answerSchema.safeParse(raw);
    if (!parsed.success) throw new GeocoderError('geocoder: unexpected answer');
    return { raw, place: 'address' in parsed.data ? parsed.data : null };
  }

  return {
    async reverse(lon, lat) {
      const local = await ask(lon, lat, opts.localLanguage);
      if (!local.place) {
        return {
          roadLocal: null,
          roadLatin: null,
          houseNumber: null,
          postcode: null,
          quarter: null,
          neighbourhood: null,
          raw: { local: local.raw, en: null },
        };
      }
      const a = local.place.address;
      const needsLatin =
        opts.localLanguage !== 'en' &&
        [road(a), quarterOf(a), a.neighbourhood].some((name) => name && !isLatin(name));
      const en = needsLatin ? await ask(lon, lat, 'en') : null;
      const b: Address = en?.place?.address ?? {};
      const area = (name: string | undefined, english: string | undefined): AreaName | null =>
        name ? { local: name, latin: latin(name, english) } : null;
      const roadLocal = road(a) ?? null;
      const close = metresBetween(lon, lat, local.place.lon, local.place.lat) <= HOUSE_NUMBER_MAX_M;
      return {
        roadLocal,
        roadLatin: roadLocal && latin(roadLocal, road(b)),
        // Without a street a number says nothing.
        houseNumber: roadLocal && close ? (a.house_number ?? null) : null,
        postcode: a.postcode ?? null,
        quarter: a.quarter ? area(a.quarter, b.quarter) : area(a.suburb, b.suburb),
        neighbourhood: area(a.neighbourhood, b.neighbourhood),
        raw: { local: local.raw, en: en?.raw ?? null },
      };
    },
  };
}
