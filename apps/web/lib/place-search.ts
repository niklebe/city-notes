// @feature Place Search (place-search)
// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
// Place search against a Photon-compatible server, called from the Owner's browser (ADR 0028):
// the request URL, the answer mapped to suggestions, and a fetch with a timeout.
import type { BoundingBox } from '@city-notes/core/city';
import { splitPair } from '@/lib/capture/coordinates';

export const MIN_QUERY_LENGTH = 3;
export const DEBOUNCE_MS = 350;
export const TIMEOUT_MS = 8000;
export const RESULT_LIMIT = 5;

export type Suggestion = { id: string; label: string; context: string; lat: number; lon: number };

export type SearchOptions = {
  /** Base address of the Photon server, e.g. `https://photon.komoot.io`. */
  url: string;
  /** The `lang` to ask for; undefined asks for local names. */
  lang?: string;
  bbox: BoundingBox;
  /** The map view the results are biased towards. */
  bias?: { lat: number; lon: number; zoom: number };
};

/** A "lat, lon" pair typed into the search box, or null for ordinary text. */
export function coordinatePair(text: string): { lat: number; lon: number } | null {
  const pair = splitPair(text);
  if (!pair) return null;
  const lat = Number(pair.lat.replace(',', '.'));
  const lon = Number(pair.lon.replace(',', '.'));
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat, lon } : null;
}

export function searchUrl(query: string, o: SearchOptions): string {
  const p = new URLSearchParams({
    q: query,
    limit: String(RESULT_LIMIT),
    bbox: [o.bbox.minLon, o.bbox.minLat, o.bbox.maxLon, o.bbox.maxLat].join(','),
    lang: o.lang ?? 'default',
  });
  if (o.bias) {
    p.set('lat', o.bias.lat.toFixed(5));
    p.set('lon', o.bias.lon.toFixed(5));
    p.set('zoom', String(Math.round(o.bias.zoom)));
  }
  return `${o.url.replace(/\/+$/, '')}/api/?${p}`;
}

type Feature = {
  geometry?: { coordinates?: [number, number] };
  properties?: Record<string, string | number | undefined>;
};

/** Photon GeoJSON to suggestions; features without a point are dropped. */
export function parseSuggestions(json: unknown): Suggestion[] {
  const features = (json as { features?: Feature[] } | null)?.features;
  if (!Array.isArray(features)) return [];
  const out: Suggestion[] = [];
  for (const f of features) {
    const c = f.geometry?.coordinates;
    const p = f.properties ?? {};
    if (!c || typeof c[0] !== 'number' || typeof c[1] !== 'number') continue;
    const text = (k: string) => (p[k] === undefined ? '' : String(p[k]).trim());
    const street = [text('street'), text('housenumber')].filter(Boolean).join(' ');
    const label = text('name') || street;
    if (!label) continue;
    const context =
      [street, text('locality'), text('district'), text('city'), text('county')].find(
        (v) => v && v !== label,
      ) ?? '';
    out.push({
      id: `${text('osm_type')}${text('osm_id')}-${out.length}`,
      label,
      context,
      lat: c[1],
      lon: c[0],
    });
  }
  return out;
}

/** Throws when the server fails, answers slowly (8 s) or the request is aborted by `signal`. */
export async function search(
  query: string,
  options: SearchOptions,
  signal: AbortSignal,
): Promise<Suggestion[]> {
  const res = await fetch(searchUrl(query, options), {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!res.ok) throw new Error(`place search answered ${res.status}`);
  return parseSuggestions(await res.json());
}
