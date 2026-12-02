// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Seeding and placing in cities unlike the shipped one: no boundaries, some levels, and no
// Municipality boundaries.
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { City } from './city';
import { createDb } from './db';
import { prepareDatabase } from './db/prepare';
import { cityNote, type GeocodeResult } from './db/schema';
import { recomputePlace } from './location';
import { fixtureCity, SPRINGFIELD } from './testing/cities';
import { MIGRATIONS_DIR, startPostgis } from './testing/postgres';

let container: StartedPostgreSqlContainer;
const pools: Array<{ end(): Promise<void> }> = [];
beforeAll(async () => {
  container = await startPostgis();
});
afterAll(async () => {
  await Promise.all(pools.map((p) => p.end()));
  await container?.stop();
});

const withPlaces = fixtureCity({
  ...SPRINGFIELD,
  places: { dir: 'cities/springfield/places' },
  text: { ...SPRINGFIELD.text, placesCredit: { en: 'Boundaries: Springfield.' } },
});

const box = (w: number, s: number, e: number, n: number) => ({
  type: 'Polygon',
  coordinates: [
    [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
      [w, s],
    ],
  ],
});

/** A cities/ directory holding the given place files of the `springfield` city. */
function citiesDir(files: Record<string, object[]>) {
  const root = mkdtempSync(path.join(tmpdir(), 'city-notes-places-'));
  const dir = path.join(root, 'springfield/places');
  mkdirSync(dir, { recursive: true });
  for (const [name, features] of Object.entries(files))
    writeFileSync(
      path.join(dir, `${name}.geojson`),
      JSON.stringify({ type: 'FeatureCollection', source: 'test', version: '1', features }),
    );
  return root;
}

const feature = (slug: string, geometry: object, parents: object = {}) => ({
  type: 'Feature',
  properties: { slug, names: { en: slug }, ...parents },
  geometry,
});

async function database(name: string, city: City, dir?: string) {
  const admin = createDb(container.getConnectionUri(), { max: 1 });
  await admin.pool.query(`create database ${name}`);
  await admin.pool.end();
  const url = new URL(container.getConnectionUri());
  url.pathname = `/${name}`;
  const { places } = await prepareDatabase(url.toString(), city, {
    migrationsFolder: MIGRATIONS_DIR,
    citiesDir: dir,
  });
  const { db, pool } = createDb(url.toString(), { max: 2 });
  pools.push(pool);

  async function placeAt(lon: number, lat: number, geocodeResult?: GeocodeResult) {
    const id = randomUUID();
    await db.insert(cityNote).values({
      id,
      capturedAt: new Date(),
      location: { x: lon, y: lat },
      locationSource: 'device',
      originalExt: 'jpg',
      geocodeResult,
    });
    await recomputePlace(db, id, city);
    const res = await db.execute(sql`
      select m.slug as municipality, d.slug as district, q.slug as quarter,
        n.slug as neighbourhood, c.out_of_area as "outOfArea"
      from city_note c
      left join municipality m on m.id = c.municipality_id
      left join district d on d.id = c.district_id
      left join quarter q on q.id = c.quarter_id
      left join neighbourhood n on n.id = c.neighbourhood_id
      where c.id = ${id}`);
    return res.rows[0];
  }
  return { places, placeAt };
}

const INSIDE = [-89.65, 39.8] as const;
const OUTSIDE = [-80, 30] as const;
const nowhere = { municipality: null, district: null, quarter: null, neighbourhood: null };
const looked: GeocodeResult = {
  quarter: { local: 'Old Town', latin: 'Old Town' },
  neighbourhood: { local: 'Riverside', latin: 'Riverside' },
  raw: { local: null, en: null },
};

describe('a city without place boundaries', () => {
  it('seeds nothing and flags out-of-area from its area, ignoring looked-up names', async () => {
    const t = await database('bare', fixtureCity());
    expect(t.places).toEqual({ municipalities: 0, districts: 0, quarters: 0, neighbourhoods: 0 });
    expect(await t.placeAt(...INSIDE, looked)).toEqual({ ...nowhere, outOfArea: false });
    expect(await t.placeAt(...OUTSIDE)).toEqual({ ...nowhere, outOfArea: true });
  });
});

describe('a city with Municipality and Neighbourhood boundaries only', () => {
  it('places in those two levels, and names come from its boundaries', async () => {
    const dir = citiesDir({
      municipalities: [feature('springfield', box(-89.7, 39.75, -89.6, 39.85))],
      neighbourhoods: [
        feature('downtown', box(-89.66, 39.79, -89.64, 39.81), { municipality: 'springfield' }),
      ],
    });
    const t = await database('two_levels', withPlaces, dir);
    expect(t.places).toEqual({ municipalities: 1, districts: 0, quarters: 0, neighbourhoods: 1 });
    expect(await t.placeAt(...INSIDE, looked)).toEqual({
      municipality: 'springfield',
      district: null,
      quarter: null,
      neighbourhood: 'downtown',
      outOfArea: false,
    });
    // Inside the area but outside the Municipality: the boundaries are the exact answer.
    expect(await t.placeAt(-89.55, 39.72)).toEqual({ ...nowhere, outOfArea: true });
  });

  it('wants every place to name its Municipality', async () => {
    const dir = citiesDir({
      municipalities: [feature('springfield', box(-89.7, 39.75, -89.6, 39.85))],
      neighbourhoods: [feature('downtown', box(-89.66, 39.79, -89.64, 39.81))],
    });
    await expect(database('unparented', withPlaces, dir)).rejects.toThrow(
      /"downtown" does not name its municipality/,
    );
  });
});

describe('a city without Municipality boundaries', () => {
  it('uses its Neighbourhoods, and its area for out-of-area', async () => {
    const dir = citiesDir({
      neighbourhoods: [feature('downtown', box(-89.66, 39.79, -89.64, 39.81))],
    });
    const t = await database('no_municipalities', withPlaces, dir);
    expect(await t.placeAt(...INSIDE, looked)).toEqual({
      ...nowhere,
      neighbourhood: 'downtown',
      outOfArea: false,
    });
    expect(await t.placeAt(-89.55, 39.72, looked)).toEqual({ ...nowhere, outOfArea: false });
    expect(await t.placeAt(...OUTSIDE)).toEqual({ ...nowhere, outOfArea: true });
  });
});
