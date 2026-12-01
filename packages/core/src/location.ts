// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// Owner Location correction and Neighbourhood lookup. Moving the pin changes the public Location
// only; the device fix stays in location_device. Fields derived from Location are recomputed.
import { eq, sql } from 'drizzle-orm';
import type { Db } from './db';
import { cityNote } from './db/schema';
import { isInAthensArea } from './geo';

/** Recompute Neighbourhood, District and the out-of-area flag from the current Location. */
export async function recomputePlace(db: Db, noteId: string): Promise<void> {
  await db.execute(sql`
    update city_note c set
      neighbourhood_id = n.id,
      district_id = coalesce(n.district_id, d.id)
    from (select 1) as one
    left join lateral (
      select id, district_id from neighbourhood
      where ST_Contains(geom, (select location from city_note where id = ${noteId}))
      order by ST_Area(geom) asc limit 1
    ) n on true
    left join lateral (
      select id from district
      where ST_Contains(geom, (select location from city_note where id = ${noteId}))
      limit 1
    ) d on true
    where c.id = ${noteId}
  `);
}

export async function moveLocation(
  db: Db,
  noteId: string,
  to: { lon: number; lat: number },
): Promise<{ found: boolean }> {
  const updated = await db
    .update(cityNote)
    .set({
      location: { x: to.lon, y: to.lat },
      locationSource: 'manual-pin',
      outOfArea: !isInAthensArea(to.lon, to.lat),
    })
    .where(eq(cityNote.id, noteId))
    .returning({ id: cityNote.id });
  if (!updated[0]) return { found: false };
  await recomputePlace(db, noteId);
  return { found: true };
}
