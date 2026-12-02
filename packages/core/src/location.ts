// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// Owner Location correction and place assignment. Moving the pin changes the public Location
// only; the device fix stays in location_device. Fields derived from Location are recomputed.
import { eq, sql } from 'drizzle-orm';
import type { NodePgQueryResultHKT } from 'drizzle-orm/node-postgres';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import type { Db } from './db';
import type * as schema from './db/schema';
import { cityNote, type AreaName, type GeocodeResult } from './db/schema';
import { isInAtticaArea } from './geo';
import { ATHENS_SLUG, LOOKUP_SOURCE } from './places';
import { slugify, transliterate } from './transliterate';

/** A Location this close to Attica's boundaries (a quay) still gets a Municipality. */
export const NEAR_BOUNDARY_M = 100;

/** A database or an open transaction on one. */
type Database = PgDatabase<NodePgQueryResultHKT, typeof schema>;
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

type Official = {
  municipality_id: number | null;
  municipality_slug: string | null;
  district_id: number | null;
  quarter_id: number | null;
  neighbourhood_id: number | null;
};

/** What the official boundaries say about the City Note's current public Location. */
async function officialPlaces(tx: Tx, noteId: string): Promise<Official> {
  const res = await tx.execute<Official>(sql`
    with p as (select location as g from city_note where id = ${noteId}),
    -- A City of Athens District wins over an ELSTAT community where their borders overlap.
    inside as (
      select d.id, d.municipality_id from district d
      join p on ST_Contains(d.geom, p.g)
      left join municipality m on m.id = d.municipality_id
      order by (m.slug = ${ATHENS_SLUG}) desc nulls last, ST_Area(d.geom) limit 1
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
    -- Official Quarter and Neighbourhood polygons exist in the City of Athens only.
    nbhd as (
      select n.id, n.quarter_id from neighbourhood n
      join p on ST_Contains(n.geom, p.g)
      where exists (select 1 from muni where slug = ${ATHENS_SLUG})
      order by ST_Area(n.geom) limit 1
    )
    select
      (select id from muni) as municipality_id,
      (select slug from muni) as municipality_slug,
      (select id from dist) as district_id,
      coalesce(
        (select quarter_id from nbhd),
        (select q.id from quarter q join p on ST_Contains(q.geom, p.g)
         where exists (select 1 from muni where slug = ${ATHENS_SLUG})
         order by ST_Area(q.geom) limit 1)
      ) as quarter_id,
      (select id from nbhd) as neighbourhood_id
  `);
  return res.rows[0]!;
}

/** The Quarter or Neighbourhood row of a looked-up name, shared within its Municipality. */
async function namedArea(
  tx: Tx,
  table: 'quarter' | 'neighbourhood',
  municipality: { id: number; slug: string },
  name: AreaName | null,
  quarterId: number | null,
): Promise<number | null> {
  const key = name && slugify(transliterate(name.el));
  if (!name || !key) return null;
  const slug = `${municipality.slug}-${key}`;
  const parent =
    table === 'neighbourhood' ? { column: sql`, quarter_id`, value: sql`, ${quarterId}` } : null;
  const res = await tx.execute<{ id: number }>(sql`
    insert into ${sql.raw(table)}
      (slug, name_el, name_en, municipality_id, source, source_version${parent?.column ?? sql``})
    values (${slug}, ${name.el}, ${name.en}, ${municipality.id}, ${LOOKUP_SOURCE}, 'reverse'${parent?.value ?? sql``})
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
export async function recomputePlace(db: Database, noteId: string): Promise<void> {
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
    if (looked && id !== null && slug !== null && slug !== ATHENS_SLUG) {
      quarterId = await namedArea(tx, 'quarter', { id, slug }, looked.quarter, null);
      neighbourhoodId = await namedArea(
        tx,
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
        outOfArea: place.municipality_id === null,
      })
      .where(eq(cityNote.id, noteId));
  });
}

/** Everything a lookup of the previous Location left behind. */
export const NO_ADDRESS = {
  addressRoadEl: null,
  addressRoadEn: null,
  addressHouseNumber: null,
  addressPostcode: null,
  geocodedAt: null,
  geocodedLocation: null,
  geocodeAttemptedAt: null,
  geocodeResult: null,
} satisfies Partial<typeof cityNote.$inferInsert>;

export async function moveLocation(
  db: Db,
  noteId: string,
  to: { lon: number; lat: number },
  enqueueGeocode: (id: string, at: { lon: number; lat: number }) => Promise<void>,
): Promise<{ found: boolean }> {
  const updated = await db
    .update(cityNote)
    .set({
      location: { x: to.lon, y: to.lat },
      locationSource: 'manual-pin',
      outOfArea: !isInAtticaArea(to.lon, to.lat),
      ...NO_ADDRESS,
    })
    .where(eq(cityNote.id, noteId))
    .returning({ id: cityNote.id });
  if (!updated[0]) return { found: false };
  await recomputePlace(db, noteId);
  await enqueueGeocode(noteId, to);
  return { found: true };
}
