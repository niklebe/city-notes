// @feature City Note Places (city-note-places)
// Reverse geocoding through Nominatim (docs/vendor/nominatim/), the public server by default. Its
// usage policy binds every caller: at most 1 request per second, an identifying User-Agent,
// results stored rather than asked for twice, and OpenStreetMap attribution where shown.
import { z } from 'zod';
import type { AreaName } from './db/schema';
import { transliterate } from './transliterate';

/** Shortest time between the starts of two requests of one geocoder. */
export const REQUEST_SPACING_MS = 1_100;
/** A house number is kept only when the matched address is this close to the Location. */
export const HOUSE_NUMBER_MAX_M = 40;

export type GeocodeAnswer = {
  roadEl: string | null;
  roadEn: string | null;
  houseNumber: string | null;
  postcode: string | null;
  quarter: AreaName | null;
  neighbourhood: AreaName | null;
  /** The answers as received; `en` is null when no English one was asked for. */
  raw: { el: unknown; en: unknown };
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
const GREEK = /\p{Script=Greek}/u;

/** The English answer's name when it is in Latin script, else the Greek one transliterated. */
const latin = (el: string, en: string | undefined) =>
  en && !GREEK.test(en) ? en : transliterate(el);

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

  async function ask(lon: number, lat: number, language: 'el' | 'en') {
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
      const el = await ask(lon, lat, 'el');
      if (!el.place) {
        return {
          roadEl: null,
          roadEn: null,
          houseNumber: null,
          postcode: null,
          quarter: null,
          neighbourhood: null,
          raw: { el: el.raw, en: null },
        };
      }
      const en = await ask(lon, lat, 'en');
      const a = el.place.address;
      const b: Address = en.place?.address ?? {};
      const area = (name: string | undefined, english: string | undefined): AreaName | null =>
        name ? { el: name, en: latin(name, english) } : null;
      const roadEl = road(a) ?? null;
      const close = metresBetween(lon, lat, el.place.lon, el.place.lat) <= HOUSE_NUMBER_MAX_M;
      return {
        roadEl,
        roadEn: roadEl && latin(roadEl, road(b)),
        // Without a street a number says nothing.
        houseNumber: roadEl && close ? (a.house_number ?? null) : null,
        postcode: a.postcode ?? null,
        quarter: a.quarter ? area(a.quarter, b.quarter) : area(a.suburb, b.suburb),
        neighbourhood: area(a.neighbourhood, b.neighbourhood),
        raw: { el: el.raw, en: en.raw },
      };
    },
  };
}
