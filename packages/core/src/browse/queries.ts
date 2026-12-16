// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// @feature Platform Infrastructure (platform-infrastructure)
// Public read queries for the wall, the map and the detail page. Every query reads the
// `public_city_note` view, so the visibility rule (published, not Hidden, Overrides applied,
// no private fields) lives in one place (design.md D9).
import { and, asc, desc, eq, inArray, or, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db';
import {
  district,
  municipality,
  neighbourhood,
  publicCityNote as v,
  quarter,
  type Localised,
} from '../db/schema';
import { categoriesOfOrigin, originOf, type Origin } from '../taxonomy';
import { PLACE_LEVELS, type Filters, type PlaceLevel, type WallOrder } from './filters';

export const WALL_PAGE_SIZE = 24;
/** Trigram word similarity needed for a typo match (design.md D10). */
export const SEARCH_TRGM_THRESHOLD = 0.5;
/** Safety cap for the map feed; far above the expected few thousand City Notes. */
export const MAP_MAX_POINTS = 20_000;

const PLACE_SLUG = {
  municipality: v.municipalitySlug,
  district: v.districtSlug,
  quarter: v.quarterSlug,
  neighbourhood: v.neighbourhoodSlug,
} satisfies Record<PlaceLevel, unknown>;

/** The user's text as one tsquery over every configuration the documents are built with. */
const tsQuery = (q: string): SQL => sql`city_search_query(${q})`;

function searchPredicate(q: string): SQL {
  return sql`(${v.searchDoc} @@ ${tsQuery(q)} OR word_similarity(lower(unaccent(${q})), ${v.searchText}) >= ${SEARCH_TRGM_THRESHOLD})`;
}

function searchRank(q: string): SQL<number> {
  return sql<number>`(ts_rank(${v.searchDoc}, ${tsQuery(q)}) + word_similarity(lower(unaccent(${q})), coalesce(${v.searchText}, '')))`;
}

/** WHERE conditions for a set of filters (all combined with AND). Dates are calendar days in
 *  `timeZone`, the city's. */
export function filterConditions(f: Filters, timeZone: string): SQL[] {
  const c: SQL[] = [];
  if (f.category.length) c.push(inArray(v.category, f.category));
  if (f.origin.length) c.push(inArray(v.category, f.origin.flatMap(categoriesOfOrigin)));
  if (f.severity.length) c.push(inArray(v.severity, f.severity));
  if (f.ridiculousness.length) c.push(inArray(v.ridiculousness, f.ridiculousness));
  for (const a of f.attributes) c.push(sql`${v.attributes} ->> ${a} = 'yes'`);
  // Selected places add up, within a level and across levels.
  const places = PLACE_LEVELS.filter((level) => f[level].length).map((level) =>
    inArray(PLACE_SLUG[level], f[level]),
  );
  if (places.length) c.push(or(...places)!);
  // Both ends are inclusive.
  if (f.from) c.push(sql`${v.capturedAt} >= (${f.from}::date)::timestamp AT TIME ZONE ${timeZone}`);
  if (f.to) c.push(sql`${v.capturedAt} < (${f.to}::date + 1)::timestamp AT TIME ZONE ${timeZone}`);
  if (f.q) c.push(searchPredicate(f.q));
  return c;
}

function orderBy(order: WallOrder, f: Filters): SQL[] {
  // Severity and Ridiculousness are Postgres enums declared mildest first, so DESC is "most".
  const recent = [desc(v.capturedAt), asc(v.id)];
  switch (order) {
    case 'newest':
      return recent;
    case 'severity':
      return [
        sql`${v.severity} DESC NULLS LAST`,
        sql`${v.ridiculousness} DESC NULLS LAST`,
        ...recent,
      ];
    case 'relevance':
      return f.q ? [desc(searchRank(f.q)), ...recent] : orderBy('ridiculousness', f);
    case 'ridiculousness':
      return [sql`${v.ridiculousness} DESC NULLS LAST`, ...recent];
  }
}

const tileColumns = {
  id: v.id,
  capturedAt: v.capturedAt,
  category: v.category,
  severity: v.severity,
  ridiculousness: v.ridiculousness,
  caption: v.caption,
  captionOverride: v.captionOverride,
  remark: v.remark,
  neighbourhoodSlug: v.neighbourhoodSlug,
  neighbourhoodNames: v.neighbourhoodNames,
  quarterNames: v.quarterNames,
  municipalityNames: v.municipalityNames,
  photoVersion: v.photoVersion,
};

type TileRow = { [K in keyof typeof tileColumns]: (typeof tileColumns)[K]['_']['data'] | null };

export type WallTile = Omit<TileRow, 'capturedAt' | 'id'> & {
  id: string;
  /** ISO string, so tiles can cross the server/client boundary and JSON unchanged. */
  capturedAt: string;
  origin: Origin | null;
};

function toTile(r: Record<string, unknown>): WallTile {
  const row = r as TileRow & { id: string; capturedAt: Date };
  return {
    ...row,
    capturedAt: row.capturedAt.toISOString(),
    origin: row.category ? originOf(row.category) : null,
  };
}

export type WallPage = { items: WallTile[]; page: number; hasMore: boolean };

/** One page of the wall (pages start at 0). */
export async function listWall(
  db: Db,
  timeZone: string,
  f: Filters,
  order: WallOrder,
  page = 0,
  pageSize = WALL_PAGE_SIZE,
): Promise<WallPage> {
  const p = Math.max(0, Math.min(Math.floor(page), 10_000));
  const rows = await db
    .select(tileColumns)
    .from(v)
    .where(and(...filterConditions(f, timeZone)))
    .orderBy(...orderBy(order, f))
    .limit(pageSize + 1)
    .offset(p * pageSize);
  return { items: rows.slice(0, pageSize).map(toTile), page: p, hasMore: rows.length > pageSize };
}

export async function countWall(db: Db, timeZone: string, f: Filters): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(v)
    .where(and(...filterConditions(f, timeZone)));
  return row?.n ?? 0;
}

export type MapFeature = {
  type: 'Feature';
  id: string;
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: {
    id: string;
    origin: Origin | 'none';
    category: string | null;
    ridiculousness: string | null;
    /** The photo version, for the thumbnail's `?v=`. */
    v: number;
  };
};
export type MapFeed = { type: 'FeatureCollection'; features: MapFeature[] };

/**
 * The compact map feed: only what markers need (design.md D11). The thumbnail is derived from the
 * id (`/img/{id}/320.webp`). The map always shows the whole filtered set.
 */
export async function mapFeed(db: Db, timeZone: string, f: Filters): Promise<MapFeed> {
  const rows = await db
    .select({
      id: v.id,
      lon: v.lon,
      lat: v.lat,
      category: v.category,
      ridiculousness: v.ridiculousness,
      photoVersion: v.photoVersion,
    })
    .from(v)
    .where(and(...filterConditions(f, timeZone)))
    .orderBy(sql`${v.ridiculousness} DESC NULLS LAST`, desc(v.capturedAt))
    .limit(MAP_MAX_POINTS);
  return {
    type: 'FeatureCollection',
    features: rows.map((r) => ({
      type: 'Feature',
      id: r.id,
      geometry: {
        type: 'Point',
        coordinates: [Math.round(r.lon * 1e6) / 1e6, Math.round(r.lat * 1e6) / 1e6],
      },
      properties: {
        id: r.id,
        origin: (r.category && originOf(r.category)) || 'none',
        category: r.category,
        ridiculousness: r.ridiculousness,
        v: r.photoVersion,
      },
    })),
  };
}

const detailColumns = {
  lon: v.lon,
  lat: v.lat,
  attributes: v.attributes,
  districtSlug: v.districtSlug,
  districtNames: v.districtNames,
  quarterSlug: v.quarterSlug,
  municipalitySlug: v.municipalitySlug,
  addressRoadLocal: v.addressRoadLocal,
  addressRoadLatin: v.addressRoadLatin,
  addressHouseNumber: v.addressHouseNumber,
  addressPostcode: v.addressPostcode,
};

export type PublicCityNote = WallTile & {
  districtSlug: string | null;
  districtNames: Localised | null;
  quarterSlug: string | null;
  municipalitySlug: string | null;
  addressRoadLocal: string | null;
  addressRoadLatin: string | null;
  addressHouseNumber: string | null;
  addressPostcode: string | null;
  remark: string | null;
  lon: number;
  lat: number;
  attributes: Record<string, 'yes' | 'no' | 'unsure'>;
};

/** One published City Note, or null when it is not public (any other Status, or Hidden). */
export async function getPublicCityNote(db: Db, id: string): Promise<PublicCityNote | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [r] = await db
    .select({ ...tileColumns, ...detailColumns })
    .from(v)
    .where(eq(v.id, id));
  if (!r) return null;
  return toTile(r) as PublicCityNote;
}

export type PlaceName = { slug: string; names: Localised };
export type PlaceOption = PlaceName & {
  count: number;
  /** The place it is listed under: the nearest larger level it belongs to. */
  parent: PlaceName | null;
};
export type PlaceOptions = Record<PlaceLevel, PlaceOption[]>;

const PLACE_TABLES = {
  municipality: { table: municipality, id: v.municipalityId, parents: [] },
  district: { table: district, id: v.districtId, parents: ['municipality'] },
  quarter: { table: quarter, id: v.quarterId, parents: ['district', 'municipality'] },
  neighbourhood: {
    table: neighbourhood,
    id: v.neighbourhoodId,
    parents: ['quarter', 'municipality'],
  },
} as const;

/** The places that have at least one published City Note, per level, for the filter lists,
 *  ordered by their names in `sortLanguage`. */
export async function listPlaceOptions(db: Db, sortLanguage: string): Promise<PlaceOptions> {
  const out = {} as PlaceOptions;
  for (const level of PLACE_LEVELS) {
    const { table, id, parents } = PLACE_TABLES[level];
    const parentJoins = parents.map(
      (p) =>
        sql`left join ${sql.identifier(p)} on ${sql.identifier(p)}.id = ${sql.identifier(level)}.${sql.identifier(`${p}_id`)}`,
    );
    const first = (column: string, type: 'text' | 'jsonb') =>
      parents.length === 0
        ? sql`null::${sql.raw(type)}`
        : sql`coalesce(${sql.join(
            parents.map((p) => sql`${sql.identifier(p)}.${sql.identifier(column)}`),
            sql`, `,
          )}, null)`;
    const res = await db.execute<{
      slug: string;
      names: Localised;
      count: number;
      parent_slug: string | null;
      parent_names: Localised | null;
    }>(sql`
      select ${sql.identifier(level)}.slug, ${sql.identifier(level)}.names, c.count,
        ${first('slug', 'text')} as parent_slug, ${first('names', 'jsonb')} as parent_names
      from (select ${id} as id, count(*)::int as count from ${v} where ${id} is not null group by 1) c
      join ${table} on ${table.id} = c.id
      ${sql.join(parentJoins, sql` `)}
      order by ${first('names', 'jsonb')} ->> ${sortLanguage} nulls first,
        ${sql.identifier(level)}.names ->> ${sortLanguage}, ${sql.identifier(level)}.slug
    `);
    out[level] = res.rows.map((r) => ({
      slug: r.slug,
      names: r.names,
      count: r.count,
      parent: r.parent_slug ? { slug: r.parent_slug, names: r.parent_names! } : null,
    }));
  }
  return out;
}

/**
 * Whether a City Note is public (published, not Hidden), by the same view as every other public
 * read. The image route asks before serving a variant (ADR 0033).
 */
export async function isPublicNote(db: Db, id: string): Promise<boolean> {
  const rows = await db.select({ id: v.id }).from(v).where(eq(v.id, id)).limit(1);
  return rows.length > 0;
}
