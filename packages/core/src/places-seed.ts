// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Seeds the place levels of a city from its boundary files, then places every City Note again.
// The format is the same for every city (docs/development.md): up to four GeoJSON files, each
// optional, whose features carry a slug, names by language code and the slugs of their parents.
// Anything particular to a source belongs in that city's converter. Idempotent: upserts by slug,
// merging pieces of one place into one MultiPolygon.
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import type pg from 'pg';
import { z } from 'zod';
import type { City } from './city';
import * as schema from './db/schema';
import { recomputePlace } from './location';

/** The `cities/` directory of the repository; the images set CITIES_DIR instead. */
export const DEFAULT_CITIES_DIR = path.resolve(import.meta.dirname, '../../../cities');

/** The levels from the largest down, with their file and the parents a feature may name. */
const LEVELS = [
  { table: 'municipality', file: 'municipalities', parents: [] },
  { table: 'district', file: 'districts', parents: ['municipality'] },
  { table: 'quarter', file: 'quarters', parents: ['municipality', 'district'] },
  {
    table: 'neighbourhood',
    file: 'neighbourhoods',
    parents: ['municipality', 'district', 'quarter'],
  },
] as const;
type Table = (typeof LEVELS)[number]['table'];

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const featureSchema = z.object({
  properties: z.object({
    slug,
    names: z.record(z.string(), z.string().min(1)),
    municipality: slug.optional(),
    district: slug.optional(),
    quarter: slug.optional(),
    /** Quarters only: officially defined, as opposed to another named area. */
    official: z.boolean().optional(),
    /** Where this feature comes from, when it differs from the file's. */
    source: z.string().optional(),
    version: z.string().optional(),
  }),
  geometry: z.looseObject({ type: z.enum(['Polygon', 'MultiPolygon']) }),
});
export const placeFileSchema = z.object({
  type: z.literal('FeatureCollection'),
  source: z.string().min(1),
  version: z.string().min(1),
  /** Licence or modification notice kept with the data. */
  notice: z.string().optional(),
  features: z.array(featureSchema),
});
export type PlaceFile = z.infer<typeof placeFileSchema>;

export type PlaceCounts = {
  municipalities: number;
  districts: number;
  quarters: number;
  neighbourhoods: number;
};

/** The directory of the city's boundary files, or null for a city without boundaries. */
export function placesDir(city: Pick<City, 'places'>, citiesDir = DEFAULT_CITIES_DIR) {
  return city.places ? path.join(citiesDir, city.places.dir.replace(/^cities\//, '')) : null;
}

function load(dir: string, name: string): PlaceFile | null {
  const file = path.join(dir, `${name}.geojson`);
  if (!existsSync(file)) return null;
  const parsed = placeFileSchema.safeParse(JSON.parse(readFileSync(file, 'utf8')));
  if (!parsed.success) throw new Error(`${file}: ${z.prettifyError(parsed.error)}`);
  return parsed.data;
}

/** One valid MultiPolygon out of the GeoJSON pieces in parameter `p` (a text array). */
const merged = (p: string) => `ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Union(ARRAY(
  select ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(x), 4326)) from unnest(${p}::text[]) x))), 3))`;

async function seedLevel(
  client: pg.Pool | pg.Client,
  dir: string,
  level: (typeof LEVELS)[number],
  ids: Record<Table, Map<string, number>>,
): Promise<number> {
  const file = load(dir, level.file);
  if (!file) return 0;
  const places = new Map<string, { first: PlaceFile['features'][number]; geoms: string[] }>();
  for (const f of file.features) {
    const place = places.get(f.properties.slug) ?? { first: f, geoms: [] };
    place.geoms.push(JSON.stringify(f.geometry));
    places.set(f.properties.slug, place);
  }

  for (const [key, { first, geoms }] of places) {
    const p = first.properties;
    const columns = ['slug', 'names', 'source', 'source_version'];
    const values: unknown[] = [
      key,
      JSON.stringify(p.names),
      p.source ?? file.source,
      p.version ?? file.version,
    ];
    for (const parent of level.parents) {
      const named = p[parent];
      // Placing goes by Municipality, so a city that has them says which one each place is in.
      if (parent === 'municipality' && named === undefined && ids.municipality.size)
        throw new Error(`${level.file}.geojson: "${key}" does not name its municipality`);
      const id = named === undefined ? null : ids[parent].get(named);
      if (id === undefined)
        throw new Error(`${level.file}.geojson: "${key}" names an unknown ${parent} "${named}"`);
      columns.push(`${parent}_id`);
      values.push(id);
    }
    if (level.table === 'quarter') {
      columns.push('official');
      values.push(p.official ?? false);
    }
    values.push(geoms);
    const params = columns.map((_, i) => `$${i + 1}`);
    columns.push('geom');
    params.push(merged(`$${values.length}`));
    const res = await client.query<{ id: number }>(
      `insert into ${level.table} (${columns.join(', ')}) values (${params.join(', ')})
       on conflict (slug) do update set
         ${columns
           .slice(1)
           .map((c) => `${c} = excluded.${c}`)
           .join(', ')}
       returning id`,
      values,
    );
    ids[level.table].set(key, res.rows[0]!.id);
  }
  return places.size;
}

export async function seedPlaces(
  client: pg.Pool | pg.Client,
  city: City,
  citiesDir = DEFAULT_CITIES_DIR,
): Promise<PlaceCounts> {
  const dir = placesDir(city, citiesDir);
  if (dir && !statSync(dir, { throwIfNoEntry: false })?.isDirectory())
    throw new Error(`places of "${city.id}": no directory ${dir}`);

  const ids: Record<Table, Map<string, number>> = {
    municipality: new Map(),
    district: new Map(),
    quarter: new Map(),
    neighbourhood: new Map(),
  };
  const counts: number[] = [];
  for (const level of LEVELS) counts.push(dir ? await seedLevel(client, dir, level, ids) : 0);

  // City Notes already stored follow the boundaries just written.
  const db = drizzle(client, { schema });
  const notes = await client.query<{ id: string }>('select id from city_note');
  for (const n of notes.rows) await recomputePlace(db, n.id, city);

  const [municipalities, districts, quarters, neighbourhoods] = counts as [
    number,
    number,
    number,
    number,
  ];
  return { municipalities, districts, quarters, neighbourhoods };
}
