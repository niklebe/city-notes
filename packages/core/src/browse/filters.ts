// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// The shared filter model for the wall and the map, encoded in the URL so a filtered view can be
// shared. Decoding is forgiving (unknown values are dropped, repeated or comma-separated params
// both work, so a plain HTML GET form submits correctly); encoding is canonical.
import {
  ATTRIBUTE_IDS,
  CATEGORY_IDS,
  ORIGINS,
  RIDICULOUSNESS,
  SEVERITIES,
  type AttributeId,
  type Category,
  type Origin,
  type Ridiculousness,
  type Severity,
} from '../taxonomy';

export type BBox = [west: number, south: number, east: number, north: number];

export type Filters = {
  category: Category[];
  origin: Origin[];
  severity: Severity[];
  ridiculousness: Ridiculousness[];
  /** Attributes that must be `yes`. */
  attributes: AttributeId[];
  /** Place slugs, one list per level. A City Note in any selected place matches. */
  municipality: string[];
  district: string[];
  quarter: string[];
  neighbourhood: string[];
  /** Captured-at range, inclusive, as calendar dates in the city (YYYY-MM-DD). */
  from?: string;
  to?: string;
  q?: string;
  bbox?: BBox;
};

export const WALL_ORDERS = ['ridiculousness', 'newest', 'severity', 'relevance'] as const;
export type WallOrder = (typeof WALL_ORDERS)[number];

export const SEARCH_MAX_CHARS = 100;

/** URL parameter names. Short ones for the long lists. */
export const PARAM = {
  category: 'category',
  origin: 'origin',
  severity: 'severity',
  ridiculousness: 'ridiculousness',
  attributes: 'attr',
  municipality: 'muni',
  district: 'district',
  quarter: 'quarter',
  neighbourhood: 'nbhd',
  from: 'from',
  to: 'to',
  q: 'q',
  bbox: 'bbox',
  sort: 'sort',
} as const;

export const EMPTY_FILTERS: Filters = {
  category: [],
  origin: [],
  severity: [],
  ridiculousness: [],
  attributes: [],
  municipality: [],
  district: [],
  quarter: [],
  neighbourhood: [],
};

/** The place filters, from the largest level to the smallest. */
export const PLACE_LEVELS = ['municipality', 'district', 'quarter', 'neighbourhood'] as const;
export type PlaceLevel = (typeof PLACE_LEVELS)[number];
/** Most places of one level in a URL. */
const MAX_PLACES = 20;

export type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

function values(src: ParamSource, name: string): string[] {
  const raw =
    src instanceof URLSearchParams ? src.getAll(name) : ([] as string[]).concat(src[name] ?? []);
  return raw
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean);
}

function first(src: ParamSource, name: string): string | undefined {
  return values(src, name)[0];
}

function oneOf<T extends string>(allowed: readonly T[], list: string[]): T[] {
  const set = new Set(list);
  // Canonical order: the order of the allowed list, no duplicates.
  return allowed.filter((a) => set.has(a));
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(s: string | undefined): string | undefined {
  if (!s || !DATE.test(s)) return undefined;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s) ? s : undefined;
}

const slugs = (src: ParamSource, name: string) =>
  [...new Set(values(src, name).filter((s) => SLUG.test(s)))].sort().slice(0, MAX_PLACES);

function parseBBox(src: ParamSource): BBox | undefined {
  const raw = src instanceof URLSearchParams ? src.get(PARAM.bbox) : src[PARAM.bbox];
  const s = Array.isArray(raw) ? raw[0] : raw;
  if (!s) return undefined;
  const n = s.split(',').map(Number);
  if (n.length !== 4 || n.some((x) => !Number.isFinite(x))) return undefined;
  const [w, south, e, north] = n as BBox;
  if (w < -180 || e > 180 || south < -90 || north > 90 || w >= e || south >= north)
    return undefined;
  return [w, south, e, north];
}

export function parseFilters(src: ParamSource): Filters {
  const q = rawQ(src);
  const bbox = parseBBox(src);
  let from = validDate(first(src, PARAM.from));
  let to = validDate(first(src, PARAM.to));
  if (from && to && from > to) [from, to] = [to, from];
  return {
    category: oneOf(CATEGORY_IDS, values(src, PARAM.category)),
    origin: oneOf(ORIGINS, values(src, PARAM.origin)),
    severity: oneOf(SEVERITIES, values(src, PARAM.severity)),
    ridiculousness: oneOf(RIDICULOUSNESS, values(src, PARAM.ridiculousness)),
    attributes: oneOf(ATTRIBUTE_IDS, values(src, PARAM.attributes)),
    municipality: slugs(src, PARAM.municipality),
    district: slugs(src, PARAM.district),
    quarter: slugs(src, PARAM.quarter),
    neighbourhood: slugs(src, PARAM.neighbourhood),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(q ? { q } : {}),
    ...(bbox ? { bbox } : {}),
  };
}

/** The search text is free text: commas are kept, whitespace collapsed, length capped. */
function rawQ(src: ParamSource): string | undefined {
  const raw = src instanceof URLSearchParams ? src.get(PARAM.q) : src[PARAM.q];
  const s = (Array.isArray(raw) ? raw[0] : raw)?.replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, SEARCH_MAX_CHARS) : undefined;
}

export function parseOrder(src: ParamSource, filters: Filters): WallOrder {
  const s = first(src, PARAM.sort);
  const order = (WALL_ORDERS as readonly string[]).includes(s ?? '') ? (s as WallOrder) : undefined;
  if (order === 'relevance' && !filters.q) return 'ridiculousness';
  return order ?? (filters.q ? 'relevance' : 'ridiculousness');
}

const round = (n: number) => Math.round(n * 1e5) / 1e5;

/** Canonical query parameters. The default order is left out. */
export function serializeFilters(f: Filters, order?: WallOrder): URLSearchParams {
  const p = new URLSearchParams();
  const list = (name: string, v: readonly string[]) => v.length && p.set(name, v.join(','));
  list(PARAM.category, f.category);
  list(PARAM.origin, f.origin);
  list(PARAM.severity, f.severity);
  list(PARAM.ridiculousness, f.ridiculousness);
  list(PARAM.attributes, f.attributes);
  for (const level of PLACE_LEVELS) list(PARAM[level], f[level]);
  if (f.from) p.set(PARAM.from, f.from);
  if (f.to) p.set(PARAM.to, f.to);
  if (f.q) p.set(PARAM.q, f.q);
  if (f.bbox) p.set(PARAM.bbox, f.bbox.map(round).join(','));
  const defaultOrder: WallOrder = f.q ? 'relevance' : 'ridiculousness';
  if (order && order !== defaultOrder) p.set(PARAM.sort, order);
  return p;
}

export function toQueryString(f: Filters, order?: WallOrder): string {
  const s = serializeFilters(f, order).toString();
  return s ? `?${s}` : '';
}

/** Filters that narrow by content (the map area is shown separately). */
export function activeFilterCount(f: Filters): number {
  return (
    f.category.length +
    f.origin.length +
    f.severity.length +
    f.ridiculousness.length +
    f.attributes.length +
    PLACE_LEVELS.reduce((n, level) => n + f[level].length, 0) +
    (f.from ? 1 : 0) +
    (f.to ? 1 : 0)
  );
}

export function withoutBBox(f: Filters): Filters {
  const { bbox: _bbox, ...rest } = f;
  return rest;
}
