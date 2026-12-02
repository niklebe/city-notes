// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Owner Location correction and place assignment. Moving the pin changes the public Location
// only; the device fix stays in location_device. Fields derived from Location are recomputed.
import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import type { NodePgQueryResultHKT } from 'drizzle-orm/node-postgres';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import type { City } from './city';
import type { Db } from './db';
import type * as schema from './db/schema';
import { cityNote, type AreaName, type GeocodeResult } from './db/schema';
import { isInArea } from './geo';
import { transliteratorFor } from './languages';
import { LOOKUP_SOURCE } from './places';
import { slugify } from './slug';

/** A Location this close to a Municipality's boundaries (a quay) still gets that Municipality. */
export const NEAR_BOUNDARY_M = 100;

/** What placing needs to know about the city. */
export type PlaceCity = Pick<City, 'area' | 'languages' | 'localLanguage'>;

/** A database or an open transaction on one. */
type Database = PgDatabase<NodePgQueryResultHKT, typeof schema>;
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

type Official = {
  lon: number;
  lat: number;
  /** False for a city without Municipality boundaries. */
  has_municipalities: boolean;
  municipality_id: number | null;
  municipality_slug: string | null;
  /** The Municipality has Quarter or Neighbourhood boundaries, so those two levels follow them. */
  has_areas: boolean;
  district_id: number | null;
  quarter_id: number | null;
  neighbourhood_id: number | null;
};

/** Whether the Municipality `id` has Quarter or Neighbourhood polygons. */
const hasAreas = (id: ReturnType<typeof sql>) => sql`(
  exists (select 1 from quarter a where a.municipality_id = ${id} and a.geom is not null)
  or exists (select 1 from neighbourhood a where a.municipality_id = ${id} and a.geom is not null))`;

/** What the boundaries say about the City Note's current public Location. */
async function officialPlaces(tx: Tx, noteId: string): Promise<Official> {
  const res = await tx.execute<Official>(sql`
    with p as (select location as g from city_note where id = ${noteId}),
    -- Where borders overlap, a District of a Municipality with Quarter or Neighbourhood
    -- boundaries wins: those are drawn in more detail.
    inside as (
      select d.id, d.municipality_id from district d
      join p on ST_Contains(d.geom, p.g)
      order by ${hasAreas(sql`d.municipality_id`)} desc, ST_Area(d.geom) limit 1
    ),
    containing as (
      select coalesce(
        (select municipality_id from inside),
        (select m.id from municipality m join p on ST_Contains(m.geom, p.g)
         order by ST_Area(m.geom) limit 1)
      ) as id
    ),
    near as (
      select m.id from municipality m, p, containing
      where containing.id is null and not exists (select 1 from inside)
        and ST_DWithin(m.geom::geography, p.g::geography, ${NEAR_BOUNDARY_M})
      order by ST_Distance(m.geom::geography, p.g::geography) limit 1
    ),
    muni as (
      select m.id, m.slug from municipality m
      where m.id = coalesce((select id from containing), (select id from near))
    ),
    dist as (
      select coalesce(
        (select id from inside),
        (select d.id from district d, p, near
         where d.municipality_id = near.id
           and ST_DWithin(d.geom::geography, p.g::geography, ${NEAR_BOUNDARY_M})
         order by ST_Distance(d.geom::geography, p.g::geography) limit 1)
      ) as id
    ),
    -- Polygons belong to the Municipality found, or to none in a city without Municipalities.
    nbhd as (
      select n.id, n.quarter_id from neighbourhood n
      join p on ST_Contains(n.geom, p.g)
      where n.municipality_id is not distinct from (select id from muni)
      order by ST_Area(n.geom) limit 1
    )
    select
      (select ST_X(g) from p) as lon,
      (select ST_Y(g) from p) as lat,
      exists (select 1 from municipality) as has_municipalities,
      (select id from muni) as municipality_id,
      (select slug from muni) as municipality_slug,
      ${hasAreas(sql`(select id from muni)`)} as has_areas,
      (select id from dist) as district_id,
      coalesce(
        (select quarter_id from nbhd),
        (select q.id from quarter q join p on ST_Contains(q.geom, p.g)
         where q.municipality_id is not distinct from (select id from muni)
         order by ST_Area(q.geom) limit 1)
      ) as quarter_id,
      (select id from nbhd) as neighbourhood_id
  `);
  return res.rows[0]!;
}

/** The slug part of a looked-up name; a hash where nothing Latin can be made of it. */
function nameKey(city: PlaceCity, name: AreaName): string {
  const latin = transliteratorFor(city.localLanguage)?.(name.local) ?? name.latin ?? name.local;
  return slugify(latin) || `x${createHash('sha256').update(name.local).digest('hex').slice(0, 10)}`;
}

/** A looked-up name by language code: the local form in the local language, else the Latin one. */
function namesOf(city: PlaceCity, name: AreaName): Record<string, string> {
  return Object.fromEntries(
    [city.localLanguage, ...city.languages].map((language) => [
      language,
      language === city.localLanguage ? name.local : (name.latin ?? name.local),
    ]),
  );
}

/** The Quarter or Neighbourhood row of a looked-up name, shared within its Municipality. */
async function namedArea(
  tx: Tx,
  city: PlaceCity,
  table: 'quarter' | 'neighbourhood',
  municipality: { id: number; slug: string },
  name: AreaName | null,
  quarterId: number | null,
): Promise<number | null> {
  if (!name) return null;
  const slug = `${municipality.slug}-${nameKey(city, name)}`;
  const names = JSON.stringify(namesOf(city, name));
  const parent =
    table === 'neighbourhood' ? { column: sql`, quarter_id`, value: sql`, ${quarterId}` } : null;
  const res = await tx.execute<{ id: number }>(sql`
    insert into ${sql.raw(table)}
      (slug, names, municipality_id, source, source_version${parent?.column ?? sql``})
    values (${slug}, ${names}::jsonb, ${municipality.id}, ${LOOKUP_SOURCE}, 'reverse'${parent?.value ?? sql``})
    on conflict (slug) do update set
      ${parent ? sql`quarter_id = coalesce(neighbourhood.quarter_id, excluded.quarter_id)` : sql`slug = excluded.slug`}
    returning id
  `);
  return res.rows[0]!.id;
}

/**
 * The only writer of a City Note's four places and exact out-of-area flag. Everything is derived
 * from the public Location and the stored lookup answer, so it can be called in any order and any
 * number of times.
 */
export async function recomputePlace(db: Database, noteId: string, city: PlaceCity): Promise<void> {
  await db.transaction(async (tx) => {
    // Locked, so a pin move cannot slip between reading the Location and writing its places.
    const locked = await tx.execute<{ geocode_result: GeocodeResult | null }>(
      sql`select geocode_result from city_note where id = ${noteId} for update`,
    );
    if (!locked.rows[0]) return;
    const place = await officialPlaces(tx, noteId);
    let { quarter_id: quarterId, neighbourhood_id: neighbourhoodId } = place;

    const looked = locked.rows[0].geocode_result;
    const { municipality_id: id, municipality_slug: slug } = place;
    // A looked-up name needs a Municipality to belong to, and one without its own boundaries.
    if (looked && id !== null && slug !== null && !place.has_areas) {
      quarterId = await namedArea(tx, city, 'quarter', { id, slug }, looked.quarter, null);
      neighbourhoodId = await namedArea(
        tx,
        city,
        'neighbourhood',
        { id, slug },
        looked.neighbourhood,
        quarterId,
      );
    }

    await tx
      .update(cityNote)
      .set({
        municipalityId: place.municipality_id,
        districtId: place.district_id,
        quarterId,
        neighbourhoodId,
        outOfArea: place.has_municipalities
          ? place.municipality_id === null
          : !isInArea(city.area, place.lon, place.lat),
      })
      .where(eq(cityNote.id, noteId));
  });
}

/** Everything a lookup of the previous Location left behind. */
export const NO_ADDRESS = {
  addressRoadLocal: null,
  addressRoadLatin: null,
  addressHouseNumber: null,
  addressPostcode: null,
  geocodedAt: null,
  geocodedLocation: null,
  geocodeAttemptedAt: null,
  geocodeResult: null,
} satisfies Partial<typeof cityNote.$inferInsert>;

export async function moveLocation(
  db: Db,
  city: PlaceCity,
  noteId: string,
  to: { lon: number; lat: number },
  enqueueGeocode: (id: string, at: { lon: number; lat: number }) => Promise<void>,
): Promise<{ found: boolean }> {
  const updated = await db
    .update(cityNote)
    .set({
      location: { x: to.lon, y: to.lat },
      locationSource: 'manual-pin',
      outOfArea: !isInArea(city.area, to.lon, to.lat),
      ...NO_ADDRESS,
    })
    .where(eq(cityNote.id, noteId))
    .returning({ id: cityNote.id });
  if (!updated[0]) return { found: false };
  await recomputePlace(db, noteId, city);
  await enqueueGeocode(noteId, to);
  return { found: true };
}
