// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityNote, district, municipality, neighbourhood, quarter } from './db/schema';
import { recomputePlace } from './location';
import { convertPlaces, PLACES_DIR, titleCaseEn } from '../../../cities/athens/convert-places';
import { seedPlaces } from './places-seed';
import { athens } from './testing/cities';
import { startMigratedDb } from './testing/postgres';

let t: Awaited<ReturnType<typeof startMigratedDb>>;
let counts: Awaited<ReturnType<typeof seedPlaces>>;
let beforeSeed: string;

beforeAll(async () => {
  t = await startMigratedDb();
  // Stored before any place exists: the seed has to place it.
  beforeSeed = await insert(23.7347, 37.9866);
  counts = await seedPlaces(t.pool, athens());
});
afterAll(async () => t?.stop());

async function insert(lon: number, lat: number, extra: Partial<typeof cityNote.$inferInsert> = {}) {
  const id = randomUUID();
  await t.db.insert(cityNote).values({
    id,
    capturedAt: new Date(),
    location: { x: lon, y: lat },
    locationSource: 'device',
    originalExt: 'jpg',
    ...extra,
  });
  return id;
}

async function placesOf(id: string) {
  const [row] = await t.db
    .select({
      municipality: municipality.slug,
      municipalityEn: sql<string | null>`${municipality.names} ->> 'en'`,
      district: district.slug,
      districtEn: sql<string | null>`${district.names} ->> 'en'`,
      quarter: quarter.slug,
      quarterEl: sql<string | null>`${quarter.names} ->> 'el'`,
      neighbourhood: neighbourhood.slug,
      neighbourhoodEl: sql<string | null>`${neighbourhood.names} ->> 'el'`,
      outOfArea: cityNote.outOfArea,
    })
    .from(cityNote)
    .leftJoin(municipality, eq(municipality.id, cityNote.municipalityId))
    .leftJoin(district, eq(district.id, cityNote.districtId))
    .leftJoin(quarter, eq(quarter.id, cityNote.quarterId))
    .leftJoin(neighbourhood, eq(neighbourhood.id, cityNote.neighbourhoodId))
    .where(eq(cityNote.id, id));
  return row!;
}

async function placeAt(lon: number, lat: number, extra = {}) {
  const id = await insert(lon, lat, extra);
  await recomputePlace(t.db, id, athens());
  return placesOf(id);
}

/** A point inside the named seeded place. */
async function pointIn(table: 'neighbourhood' | 'quarter', slug: string) {
  const res = await t.pool.query<{ lon: number; lat: number }>(
    `select ST_X(p) as lon, ST_Y(p) as lat
     from (select ST_PointOnSurface(geom) as p from ${table} where slug = $1) s`,
    [slug],
  );
  return res.rows[0]!;
}

const nowhere = {
  municipality: null,
  district: null,
  quarter: null,
  neighbourhood: null,
};

describe('place seed', () => {
  it('seeds every level, idempotently', async () => {
    expect(counts).toEqual({
      municipalities: 66,
      districts: 124,
      quarters: 53,
      neighbourhoods: 143,
    });
    const snapshot = async () =>
      (
        await t.pool.query(
          `select 'm' as t, id, slug from municipality
           union all select 'd', id, slug from district
           union all select 'q', id, slug from quarter
           union all select 'n', id, slug from neighbourhood
           order by 1, 2`,
        )
      ).rows;
    const first = await snapshot();
    expect(first).toHaveLength(66 + 124 + 53 + 143);
    await seedPlaces(t.pool, athens());
    expect(await snapshot()).toEqual(first);
  });

  it('marks the 38 official Quarters', async () => {
    const res = await t.pool.query('select count(*)::int as n from quarter where official');
    expect(res.rows[0]).toEqual({ n: 38 });
  });

  it('gives every City Neighbourhood a Quarter in its own District', async () => {
    const res = await t.pool.query(
      `select n.slug from neighbourhood n left join quarter q on q.id = n.quarter_id
       where q.id is null or q.district_id is distinct from n.district_id
         or n.municipality_id is null`,
    );
    expect(res.rows).toEqual([]);
  });

  it('keeps the two Neighbourhoods named Πλατεία Αττικής apart', async () => {
    const res = await t.pool.query<{ slug: string; district: string }>(
      `select n.slug, d.slug as district from neighbourhood n
       join district d on d.id = n.district_id
       where n.names ->> 'el' = 'ΠΛΑΤΕΙΑ ΑΤΤΙΚΗΣ' order by d.slug`,
    );
    expect(res.rows.map((r) => r.district)).toEqual(['dk-4', 'dk-6']);
    expect(res.rows.map((r) => r.slug)).toContain('plateia-attikis');
    for (const row of res.rows) {
      const p = await pointIn('neighbourhood', row.slug);
      expect(await placeAt(p.lon, p.lat)).toMatchObject({
        neighbourhood: row.slug,
        district: row.district,
      });
    }
  });

  it('puts Καμπά in the Quarter its geometry lies in', async () => {
    const res = await t.pool.query(
      `select q.names ->> 'el' as name from neighbourhood n join quarter q on q.id = n.quarter_id
       where n.names ->> 'el' = 'ΚΑΜΠΑ'`,
    );
    expect(res.rows).toEqual([{ name: 'ΚΑΤΩ ΠΕΤΡΑΛΩΝΑ' }]);
  });

  it('places City Notes stored before the seed', async () => {
    expect(await placesOf(beforeSeed)).toMatchObject({
      municipality: 'athens',
      neighbourhood: 'exarcheia',
    });
  });

  it('is made from the downloads by the converter, which reproduces the committed files', async () => {
    const client = await t.pool.connect();
    try {
      for (const [name, text] of Object.entries(await convertPlaces(client)))
        expect(text === readFileSync(path.join(PLACES_DIR, name), 'utf8'), name).toBe(true);
    } finally {
      client.release(true);
    }
  });

  it('title-cases English names, keeping Roman numerals', () => {
    expect(titleCaseEn('NEAPOLI I')).toBe('Neapoli I');
    expect(titleCaseEn('AKADIMIA PLATONOS II')).toBe('Akadimia Platonos II');
  });
});

describe('place assignment', () => {
  it('gives a point on Exarcheia Square all four levels', async () => {
    expect(await placeAt(23.7347, 37.9866)).toMatchObject({
      municipality: 'athens',
      district: 'dk-1',
      quarterEl: 'ΜΟΥΣΕΙΟ-ΕΞΑΡΧΕΙΑ-ΝΕΑΠΟΛΗ',
      neighbourhoodEl: 'ΕΞΑΡΧΕΙΑ',
      outOfArea: false,
    });
  });

  it('gives a park a Quarter and a Neighbourhood', async () => {
    // Lykavittos hill
    const p = await placeAt(23.7433, 37.9819);
    expect(p.quarterEl).toBe('ΛΥΚΑΒΗΤΤΟΣ');
    expect(p.neighbourhoodEl).toContain('ΛΥΚΑΒΗΤΤΟΣ');
  });

  it('gives a point in Kifisia its Municipality and community', async () => {
    expect(await placeAt(23.8111, 38.0742)).toEqual({
      ...nowhere,
      municipality: 'kifissia',
      municipalityEn: 'Kifissia',
      district: 'dk-46050101',
      districtEn: 'Kifisias Municipal Community',
      quarterEl: null,
      neighbourhoodEl: null,
      outOfArea: false,
    });
  });

  it('gives a Municipality without communities no District', async () => {
    // Piraeus, Dimotiko Theatro
    expect(await placeAt(23.6465, 37.9429)).toMatchObject({
      ...nowhere,
      municipality: 'pireas',
    });
  });

  it('takes the nearest Municipality and District within 100 m of the boundary', async () => {
    // Points 30 m and 300 m straight out to sea from the coast of Piraeus and of Alimos.
    const offshore = async (slug: string, metres: number) => {
      const res = await t.pool.query<{ lon: number; lat: number }>(
        `with land as (select ST_Union(geom) as g from municipality),
         m as (select geom from municipality where slug = $1),
         candidates as (
           select ST_Project(d.geom::geography, $2::float8, radians(a::float8))::geometry as p
           from m, ST_DumpPoints(ST_Boundary(m.geom)) d, generate_series(0, 350, 10) a
         )
         select ST_X(p) as lon, ST_Y(p) as lat from candidates, land, m
         where not ST_Intersects(land.g, p)
           and ST_Distance(m.geom::geography, p::geography) > $2::float8 * 0.95
           and (select count(*) from municipality o
                where ST_DWithin(o.geom::geography, p::geography, $2::float8 + 50)) = 1
         limit 1`,
        [slug, metres],
      );
      return res.rows[0]!;
    };
    const quay = await offshore('pireas', 30);
    expect(await placeAt(quay.lon, quay.lat)).toMatchObject({
      municipality: 'pireas',
      district: null,
      outOfArea: false,
    });
    // A Municipality with communities gives its nearest District too.
    const jetty = await offshore('lavrio', 30);
    const place = await placeAt(jetty.lon, jetty.lat);
    expect(place.municipality).toBe('lavrio');
    expect(place.district).toMatch(/^dk-4905/);
    const sea = await offshore('pireas', 300);
    expect(await placeAt(sea.lon, sea.lat)).toMatchObject({ ...nowhere, outOfArea: true });
  });

  it('gives Thessaloniki no place at any level', async () => {
    expect(await placeAt(22.9444, 40.6401)).toMatchObject({ ...nowhere, outOfArea: true });
  });

  const looked = (quarterName: string | null, nbhd: string | null) => ({
    geocodeResult: {
      quarter: quarterName ? { local: quarterName, latin: `${quarterName} (en)` } : null,
      neighbourhood: nbhd ? { local: nbhd, latin: `${nbhd} (en)` } : null,
      raw: { local: null, en: null },
    },
  });

  it('shares a looked-up Quarter and Neighbourhood within a Municipality', async () => {
    const answer = looked('Καστέλλα', 'Προφήτης Ηλίας');
    const a = await placeAt(23.6465, 37.9429, answer);
    const b = await placeAt(23.649, 37.9445, answer);
    expect(a).toMatchObject({
      quarter: 'pireas-kastella',
      neighbourhood: 'pireas-profitis-ilias',
    });
    expect(b).toMatchObject({ quarter: a.quarter, neighbourhood: a.neighbourhood });
    const rows = await t.pool.query(
      `select n.source, n.geom is null as no_geom, q.slug as quarter
       from neighbourhood n join quarter q on q.id = n.quarter_id
       where n.slug = 'pireas-profitis-ilias'`,
    );
    expect(rows.rows).toEqual([
      { source: 'openstreetmap', no_geom: true, quarter: 'pireas-kastella' },
    ]);
    // The same name in another Municipality is another place.
    expect((await placeAt(23.8111, 38.0742, answer)).quarter).toBe('kifissia-kastella');
  });

  it('leaves a level empty when the lookup names nothing', async () => {
    expect(await placeAt(23.6465, 37.9429, looked(null, null))).toMatchObject({
      quarter: null,
      neighbourhood: null,
    });
  });

  it('ignores looked-up names inside the City of Athens', async () => {
    expect(await placeAt(23.7347, 37.9866, looked('Αλλού', 'Παραπέρα'))).toMatchObject({
      quarterEl: 'ΜΟΥΣΕΙΟ-ΕΞΑΡΧΕΙΑ-ΝΕΑΠΟΛΗ',
      neighbourhoodEl: 'ΕΞΑΡΧΕΙΑ',
    });
    const res = await t.pool.query(
      `select count(*)::int as n from quarter where slug like 'athens-%'`,
    );
    expect(res.rows[0]).toEqual({ n: 0 });
  });

  it('changes nothing when called again', async () => {
    const id = await insert(23.6465, 37.9429, looked('Φρεαττύδα', 'Ζέα'));
    await recomputePlace(t.db, id, athens());
    const state = async () =>
      (
        await t.db.execute(sql`
          select c.municipality_id, c.district_id, c.quarter_id, c.neighbourhood_id, c.out_of_area,
            (select count(*)::int from quarter) as quarters,
            (select count(*)::int from neighbourhood) as neighbourhoods
          from city_note c where c.id = ${id}`)
      ).rows[0];
    const first = await state();
    await recomputePlace(t.db, id, athens());
    expect(await state()).toEqual(first);
  });
});
