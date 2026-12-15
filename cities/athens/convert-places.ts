// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Converts the Athens downloads in source/ (fetch-places.sh) into the neutral place files of
// places/ that the seed reads. Everything particular to these sources lives here. Municipalities
// and the Districts outside the City of Athens are ELSTAT's; the City's own layers give its 7
// Districts (Δημοτικές Κοινότητες), 53 Quarters (38 official Συνοικίες and 15 parks and other
// areas) and its Neighbourhoods (129 official Γειτονιές and 15 unofficial areas), so every point
// in the city gets a name. Their sources and licences: README.md beside this file.
//
//   pnpm --filter @city-notes/core exec tsx ../../cities/athens/convert-places.ts
//
// Needs Docker: where a Neighbourhood lies is computed by a throwaway PostGIS.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createDb } from '../../packages/core/src/db';
import { transliterate } from '../../packages/core/src/languages/el';
import type { PlaceFile } from '../../packages/core/src/places-seed';
import { slugify } from '../../packages/core/src/slug';
import { startPostgis } from '../../packages/core/src/testing/postgres';

export const SOURCE_DIR = path.resolve(import.meta.dirname, 'source');
export const PLACES_DIR = path.resolve(import.meta.dirname, 'places');

/** The `source` stored with a place. */
const CITY = 'gis.cityofathens.gr';
const ELSTAT = 'statistics.gr';
const ATHENS = 'athens';

type Download = {
  source: string;
  layer: string;
  fetched: string;
  features: { properties: Record<string, string | number | null>; geometry: unknown }[];
};
type Feature = PlaceFile['features'][number];
/** What the converter needs of a PostGIS connection. */
type Client = {
  query<T = Record<string, unknown>>(text: string, values?: unknown[]): Promise<{ rows: T[] }>;
};

function load(dir: string, file: string): Download & { version: string } {
  const d: Download = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  return { ...d, version: `${d.layer}@${d.fetched}` };
}

/** "NEAPOLI I" -> "Neapoli I"; keeps Roman numerals upper case. */
export function titleCaseEn(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/\b(Ii|Iii|Iv|Vi|I|V)\b/g, (r) => r.toUpperCase());
}

const ordinalEn = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

const feature = (properties: Feature['properties'], geometry: unknown): Feature => ({
  properties,
  geometry: geometry as Feature['geometry'],
});

/** One feature per line, so a refreshed source gives a readable diff. */
function serialise(head: Omit<PlaceFile, 'features'>, features: Feature[]): string {
  const lines = features.map((f) =>
    JSON.stringify({ type: 'Feature', properties: f.properties, geometry: f.geometry }),
  );
  return `${JSON.stringify(head).slice(0, -1)},"features":[\n${lines.join(',\n')}\n]}\n`;
}

function boundaries(dir: string) {
  const dimoi = load(dir, 'elstat_dimoi.geojson');
  const koinotites = load(dir, 'elstat_koinotites.geojson');
  const cityDistricts = load(dir, 'dimotikes_koinotites.geojson');

  const codes = new Map<string, string>(); // ELSTAT code -> slug
  const municipalities = dimoi.features.map((f) => {
    const en = String(f.properties.NAME_ENG).replace(/^Municipality of\s+/, '');
    const slug = slugify(en);
    codes.set(String(f.properties.CODE), slug);
    const el = String(f.properties.NAME_GR); // keeps "ΔΗΜΟΣ": a bare genitive ("ΒΥΡΩΝΟΣ") reads as a fragment on a name plate
    return feature({ slug, names: { el, en } }, f.geometry);
  });

  const own = cityDistricts.features.map((f) => {
    const no = Number(f.properties.no);
    return feature(
      {
        slug: `dk-${no}`,
        names: { el: `${no}η Δημοτική Κοινότητα`, en: `${ordinalEn(no)} Municipal Community` },
        municipality: ATHENS,
        source: CITY,
        version: cityDistricts.version,
      },
      f.geometry,
    );
  });
  // ELSTAT lists a placeholder community for a Municipality that is not divided into any.
  const others = koinotites.features
    .filter((f) => !String(f.properties.LAU_LABEL3).startsWith('ΨΕΥΔΟ'))
    .map((f) => {
      const code = String(f.properties.KAL2022);
      const el = String(f.properties.LAU_LABEL3);
      const name = el.replace(/^Δημοτική Κοινότητα\s+/, '');
      return feature(
        {
          slug: `dk-${code}`,
          names: { el, en: `${transliterate(name)} Municipal Community` },
          municipality: codes.get(code.slice(0, 4))!,
        },
        f.geometry,
      );
    });

  return {
    municipalities: serialise(
      { type: 'FeatureCollection', source: ELSTAT, version: dimoi.version, notice: dimoi.source },
      municipalities,
    ),
    districts: serialise(
      {
        type: 'FeatureCollection',
        source: ELSTAT,
        version: koinotites.version,
        notice: `${koinotites.source} The City of Athens' Districts: ${cityDistricts.source}.`,
      },
      [...own, ...others],
    ),
  };
}

type Quarter = { slug: string; el: string; district: string };

function quarters(dir: string) {
  const file = load(dir, 'synoikies.geojson');
  const bySlug = new Map<string, Quarter>();
  const features = file.features.map((f) => {
    const p = f.properties;
    const en = titleCaseEn(String(p.name_en));
    const q = { slug: slugify(en), el: String(p.name), district: `dk-${Number(p.dk)}` };
    bySlug.set(q.slug, q);
    return feature(
      {
        slug: q.slug,
        names: { el: q.el, en },
        municipality: ATHENS,
        district: q.district,
        official: Number(p.synoik_the) === 1,
      },
      f.geometry,
    );
  });
  return {
    bySlug,
    features,
    text: serialise(
      { type: 'FeatureCollection', source: CITY, version: file.version, notice: file.source },
      features,
    ),
  };
}

/**
 * A Neighbourhood's Quarter is the one covering the largest share of it (the layer's own
 * attribute disagrees with the geometry once). Pieces merge by name within a Quarter, so two
 * different Neighbourhoods that share a name stay two.
 */
async function neighbourhoods(
  client: Client,
  dir: string,
  all: Awaited<ReturnType<typeof quarters>>,
) {
  await client.query('create extension if not exists postgis');
  await client.query('create temporary table q (slug text, geom geometry)');
  for (const f of all.features) {
    await client.query(
      'insert into q values ($1, ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($2), 4326)))',
      [f.properties.slug, JSON.stringify(f.geometry)],
    );
  }
  await client.query(
    `create temporary table quarters as
     select slug, ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Union(geom)), 3)) as geom
     from q group by slug`,
  );

  const file = load(dir, 'geitonies.geojson');
  type Group = { el: string; en: string; quarter: Quarter; geoms: unknown[] };
  const byName = new Map<string, Map<string, Group>>(); // plain slug -> Quarter slug -> Group
  for (const f of file.features) {
    const p = f.properties;
    const named = p.geitonia && p.geitonia !== '--';
    const el = String(named ? p.geitonia : p.name_place);
    const en = titleCaseEn(String(named ? p.geiton_en : p.name_pl_en));
    const covering = await client.query<{ slug: string }>(
      `with n as (select ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)) as g)
       select quarters.slug from quarters, n
       where ST_Intersects(quarters.geom, n.g)
       order by ST_Area(ST_Intersection(quarters.geom, n.g)) desc limit 1`,
      [JSON.stringify(f.geometry)],
    );
    const quarter = all.bySlug.get(covering.rows[0]!.slug)!;
    const slug = slugify(en) || slugify(transliterate(el));
    const groups = byName.get(slug) ?? new Map<string, Group>();
    const group = groups.get(quarter.slug) ?? { el, en, quarter, geoms: [] };
    group.geoms.push(f.geometry);
    byName.set(slug, groups.set(quarter.slug, group));
  }

  const features: Feature[] = [];
  for (const [slug, groups] of byName) {
    // The plain slug goes to the one whose Quarter has the same name.
    const [first, ...rest] = [...groups.values()].sort(
      (a, b) =>
        Number(b.quarter.el === b.el) - Number(a.quarter.el === a.el) ||
        a.quarter.slug.localeCompare(b.quarter.slug),
    );
    const slugged = [
      { slug, group: first! },
      ...rest.map((group) => ({ slug: `${slug}-${group.quarter.slug}`, group })),
    ];
    for (const { slug: own, group } of slugged) {
      for (const geometry of group.geoms) {
        features.push(
          feature(
            {
              slug: own,
              names: { el: group.el, en: group.en },
              municipality: ATHENS,
              district: group.quarter.district,
              quarter: group.quarter.slug,
            },
            geometry,
          ),
        );
      }
    }
  }
  return serialise(
    { type: 'FeatureCollection', source: CITY, version: file.version, notice: file.source },
    features,
  );
}

/** The four files of places/, by name. */
export async function convertPlaces(
  client: Client,
  dir = SOURCE_DIR,
): Promise<Record<string, string>> {
  const q = quarters(dir);
  const b = boundaries(dir);
  return {
    'municipalities.geojson': b.municipalities,
    'districts.geojson': b.districts,
    'quarters.geojson': q.text,
    'neighbourhoods.geojson': await neighbourhoods(client, dir, q),
  };
}

async function main() {
  const container = await startPostgis();
  const { pool } = createDb(container.getConnectionUri(), { max: 1 });
  try {
    const client = await pool.connect();
    try {
      for (const [name, text] of Object.entries(await convertPlaces(client))) {
        writeFileSync(path.join(PLACES_DIR, name), text);
        console.log(`wrote places/${name}`);
      }
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
    await container.stop();
  }
}

if (process.argv[1] === import.meta.filename) await main();
