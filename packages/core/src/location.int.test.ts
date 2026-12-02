// @feature City Note Capture (city-note-capture)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { athens } from './testing/cities';
import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote } from './db/schema';
import { moveLocation, recomputePlace } from './location';
import { startMigratedDb } from './testing/postgres';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
let west: number;
let east: number;
const lookups: Array<{ id: string; lon: number; lat: number }> = [];
const enqueue = async (id: string, at: { lon: number; lat: number }) => {
  lookups.push({ id, ...at });
};

// Two adjacent test squares split at lon 23.73 (synthetic, not real boundaries).
const square = (x0: number, x1: number) =>
  `MULTIPOLYGON(((${x0} 37.97, ${x1} 37.97, ${x1} 37.99, ${x0} 37.99, ${x0} 37.97)))`;

beforeAll(async () => {
  t = await startMigratedDb();
  const m = await t.pool.query(
    `insert into municipality (slug, names, geom, source, source_version)
     values ('athens', '{"el":"Α","en":"Athens"}', ST_GeomFromText($1, 4326), 'test', '1') returning id`,
    [square(23.7, 23.76)],
  );
  const d = await t.pool.query(
    `insert into district (slug, names, municipality_id, geom, source, source_version)
     values ('d1', '{"el":"Δ1","en":"D1"}', $2, ST_GeomFromText($1, 4326), 'test', '1') returning id`,
    [square(23.7, 23.76), m.rows[0].id],
  );
  const ins = (slug: string, wkt: string) =>
    t.pool.query(
      `insert into neighbourhood
         (slug, names, district_id, municipality_id, geom, source, source_version)
       values ($1, jsonb_build_object('en', $1::text), $2, $4, ST_GeomFromText($3, 4326), 'test', '1')
       returning id`,
      [slug, d.rows[0].id, wkt, m.rows[0].id],
    );
  west = (await ins('west', square(23.7, 23.73))).rows[0].id;
  east = (await ins('east', square(23.73, 23.76))).rows[0].id;
});
afterAll(async () => t?.stop());

describe('Owner Location correction', () => {
  it('drops the old address at once and recomputes the places', async () => {
    const id = randomUUID();
    await t.db.insert(cityNote).values({
      id,
      capturedAt: new Date(),
      location: { x: 23.72, y: 37.98 },
      locationSource: 'device',
      originalExt: 'jpg',
      addressRoadLocal: 'Σπύρου Τρικούπη',
      addressRoadLatin: 'Spyrou Trikoupi',
      addressHouseNumber: '12',
      addressPostcode: '106 83',
      geocodedAt: new Date(),
      geocodedLocation: { x: 23.72, y: 37.98 },
      geocodeAttemptedAt: new Date(),
      geocodeResult: { quarter: null, neighbourhood: null, raw: { local: null, en: null } },
    });
    await recomputePlace(t.db, id, athens());
    await moveLocation(t.db, athens(), id, { lon: 23.74, lat: 37.98 }, enqueue);
    const [row] = await t.db.select().from(cityNote).where(eq(cityNote.id, id));
    expect(row).toMatchObject({
      addressRoadLocal: null,
      addressRoadLatin: null,
      addressHouseNumber: null,
      addressPostcode: null,
      geocodedAt: null,
      geocodedLocation: null,
      geocodeAttemptedAt: null,
      geocodeResult: null,
      neighbourhoodId: east,
      outOfArea: false,
    });
    expect(lookups).toContainEqual({ id, lon: 23.74, lat: 37.98 });
  });

  it('moves the pin across a Neighbourhood boundary, keeps the device Location, recomputes the Neighbourhood', async () => {
    const id = randomUUID();
    await t.db.insert(cityNote).values({
      id,
      capturedAt: new Date(),
      location: { x: 23.72, y: 37.98 },
      locationDevice: { x: 23.72, y: 37.98 },
      accuracyM: 120,
      locationSource: 'device',
      originalExt: 'jpg',
    });
    await recomputePlace(t.db, id, athens());
    let [row] = await t.db.select().from(cityNote).where(eq(cityNote.id, id));
    expect(row!.neighbourhoodId).toBe(west);

    expect(await moveLocation(t.db, athens(), id, { lon: 23.74, lat: 37.98 }, enqueue)).toEqual({
      found: true,
    });
    [row] = await t.db.select().from(cityNote).where(eq(cityNote.id, id));
    expect(row!.neighbourhoodId).toBe(east);
    expect(row!.location).toEqual({ x: 23.74, y: 37.98 });
    expect(row!.locationDevice).toEqual({ x: 23.72, y: 37.98 });
    expect(row!.locationSource).toBe('manual-pin');
    expect(row!.districtId).not.toBeNull();
  });

  it('clears the Neighbourhood when moved outside every polygon', async () => {
    const id = randomUUID();
    await t.db.insert(cityNote).values({
      id,
      capturedAt: new Date(),
      location: { x: 23.72, y: 37.98 },
      locationSource: 'device',
      originalExt: 'jpg',
    });
    await moveLocation(t.db, athens(), id, { lon: 23.6465, lat: 37.942 }, enqueue);
    const res = await t.db.execute(
      sql`select neighbourhood_id, out_of_area from city_note where id = ${id}`,
    );
    expect(res.rows[0]).toEqual({ neighbourhood_id: null, out_of_area: true });
  });

  it('reports a missing City Note and queues no lookup', async () => {
    const before = lookups.length;
    expect(
      await moveLocation(t.db, athens(), randomUUID(), { lon: 23.7, lat: 37.9 }, enqueue),
    ).toEqual({
      found: false,
    });
    expect(lookups).toHaveLength(before);
  });
});
