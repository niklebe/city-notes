// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// Seeds the four place levels from the committed boundary files (their sources and licences are in
// packages/core/README.md), then places every City Note again. Municipalities and the Districts
// outside the City of Athens are ELSTAT's; the City's own layers give its 7 Districts (Δημοτικές
// Κοινότητες), 53 Quarters (38 official Συνοικίες and 15 parks and other areas) and its
// Neighbourhoods (129 official Γειτονιές and 15 unofficial areas), so every point in the city gets
// a name. Idempotent: upserts by slug, merging pieces of one place into one MultiPolygon.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import type pg from 'pg';
import * as schema from './db/schema';
import { recomputePlace } from './location';
import { ATHENS_SLUG } from './places';
import { slugify, transliterate } from './transliterate';

type Feature = { properties: Record<string, string | number | null>; geometry: unknown };
type Collection = { source: string; layer: string; fetched: string; features: Feature[] };

const CITY = 'gis.cityofathens.gr';
const ELSTAT = 'statistics.gr';

/** "NEAPOLI I" -> "Neapoli I"; keeps Roman numerals upper case. */
export function titleCaseEn(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/\b(Ii|Iii|Iv|Vi|I|V)\b/g, (r) => r.toUpperCase());
}

const ordinalEn = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

function load(dir: string, file: string): Collection & { version: string } {
  const c: Collection = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
  return { ...c, version: `${c.layer}@${c.fetched}` };
}

/** One valid MultiPolygon out of the GeoJSON pieces in parameter `p` (a text array). */
const merged = (p: string) => `ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Union(ARRAY(
  select ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON(x), 4326)) from unnest(${p}::text[]) x))), 3))`;

type Row = {
  slug: string;
  nameEl: string;
  nameEn: string;
  geoms: string[];
  source: string;
  version: string;
  /** Further columns: the parents, and a Quarter's `official`. */
  extra?: Record<string, number | boolean | null>;
};

async function upsert(client: pg.Pool | pg.Client, table: string, row: Row): Promise<number> {
  const extra = Object.entries(row.extra ?? {});
  const columns = ['slug', 'name_el', 'name_en', 'source', 'source_version'];
  const values = [row.slug, row.nameEl, row.nameEn, row.source, row.version, row.geoms];
  const params = ['$1', '$2', '$3', '$4', '$5', merged('$6')];
  for (const [column, value] of extra) {
    columns.push(column);
    values.push(value as never);
    params.push(`$${values.length}`);
  }
  columns.splice(5, 0, 'geom');
  const res = await client.query<{ id: number }>(
    `insert into ${table} (${columns.join(', ')}) values (${params.join(', ')})
     on conflict (slug) do update set
       ${columns
         .slice(1)
         .map((c) => `${c} = excluded.${c}`)
         .join(', ')}
     returning id`,
    values,
  );
  return res.rows[0]!.id;
}

export const DEFAULT_SEED_DIR = path.resolve(import.meta.dirname, '../seed/athens');

/** The City of Athens' Municipality and its 7 Districts, ELSTAT's for the rest of Attica. */
async function seedBoundaries(client: pg.Pool | pg.Client, dir: string) {
  const dimoi = load(dir, 'elstat_dimoi.geojson');
  const koinotites = load(dir, 'elstat_koinotites.geojson');
  const cityDistricts = load(dir, 'dimotikes_koinotites.geojson');

  const municipalities = new Map<string, number>(); // ELSTAT code -> id
  for (const f of dimoi.features) {
    const nameEn = String(f.properties.NAME_ENG).replace(/^Municipality of\s+/, '');
    const id = await upsert(client, 'municipality', {
      slug: slugify(nameEn),
      nameEl: String(f.properties.NAME_GR).replace(/^ΔΗΜΟΣ\s+/, ''),
      nameEn,
      geoms: [JSON.stringify(f.geometry)],
      source: ELSTAT,
      version: dimoi.version,
    });
    municipalities.set(String(f.properties.CODE), id);
  }
  const athens = await client.query<{ id: number }>('select id from municipality where slug = $1', [
    ATHENS_SLUG,
  ]);
  const athensId = athens.rows[0]!.id;

  const districts = new Map<number, number>(); // City of Athens District number -> id
  for (const f of cityDistricts.features) {
    const no = Number(f.properties.no);
    const id = await upsert(client, 'district', {
      slug: `dk-${no}`,
      nameEl: `${no}η Δημοτική Κοινότητα`,
      nameEn: `${ordinalEn(no)} Municipal Community`,
      geoms: [JSON.stringify(f.geometry)],
      source: CITY,
      version: cityDistricts.version,
      extra: { municipality_id: athensId },
    });
    districts.set(no, id);
  }

  // ELSTAT lists a placeholder community for a Municipality that is not divided into any.
  const communities = koinotites.features.filter(
    (f) => !String(f.properties.LAU_LABEL3).startsWith('ΨΕΥΔΟ'),
  );
  for (const f of communities) {
    const code = String(f.properties.KAL2022);
    const nameEl = String(f.properties.LAU_LABEL3);
    const name = nameEl.replace(/^Δημοτική Κοινότητα\s+/, '');
    await upsert(client, 'district', {
      slug: `dk-${code}`,
      nameEl,
      nameEn: `${transliterate(name)} Municipal Community`,
      geoms: [JSON.stringify(f.geometry)],
      source: ELSTAT,
      version: koinotites.version,
      extra: { municipality_id: municipalities.get(code.slice(0, 4))! },
    });
  }

  return {
    athensId,
    cityDistricts: districts,
    municipalities: municipalities.size,
    districts: districts.size + communities.length,
  };
}

type Quarter = { id: number; slug: string; nameEl: string; districtId: number };

async function seedQuarters(
  client: pg.Pool | pg.Client,
  dir: string,
  athensId: number,
  districts: Map<number, number>,
) {
  const file = load(dir, 'synoikies.geojson');
  const quarters = new Map<number, Quarter>();
  for (const f of file.features) {
    const p = f.properties;
    const nameEn = titleCaseEn(String(p.name_en));
    const q = {
      slug: slugify(nameEn),
      nameEl: String(p.name),
      districtId: districts.get(Number(p.dk))!,
    };
    const id = await upsert(client, 'quarter', {
      slug: q.slug,
      nameEl: q.nameEl,
      nameEn,
      geoms: [JSON.stringify(f.geometry)],
      source: CITY,
      version: file.version,
      extra: {
        district_id: q.districtId,
        municipality_id: athensId,
        official: Number(p.synoik_the) === 1,
      },
    });
    quarters.set(id, { id, ...q });
  }
  return quarters;
}

/**
 * A Neighbourhood's Quarter is the one covering the largest share of it (the layer's own
 * attribute disagrees with the geometry once). Pieces merge by name within a Quarter, so two
 * different Neighbourhoods that share a name stay two.
 */
async function seedNeighbourhoods(
  client: pg.Pool | pg.Client,
  dir: string,
  athensId: number,
  quarters: Map<number, Quarter>,
) {
  const file = load(dir, 'geitonies.geojson');
  type Group = { nameEl: string; nameEn: string; quarter: Quarter; geoms: string[] };
  const byName = new Map<string, Map<number, Group>>(); // plain slug -> Quarter id -> Group
  for (const f of file.features) {
    const p = f.properties;
    const named = p.geitonia && p.geitonia !== '--';
    const nameEl = String(named ? p.geitonia : p.name_place);
    const nameEn = titleCaseEn(String(named ? p.geiton_en : p.name_pl_en));
    const geom = JSON.stringify(f.geometry);
    const covering = await client.query<{ id: number }>(
      `with n as (select ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)) as g)
       select q.id from quarter q, n
       where q.source = $2 and ST_Intersects(q.geom, n.g)
       order by ST_Area(ST_Intersection(q.geom, n.g)) desc limit 1`,
      [geom, CITY],
    );
    const quarter = quarters.get(covering.rows[0]!.id)!;
    const slug = slugify(nameEn) || slugify(transliterate(nameEl));
    const groups = byName.get(slug) ?? new Map<number, Group>();
    const group = groups.get(quarter.id) ?? { nameEl, nameEn, quarter, geoms: [] };
    group.geoms.push(geom);
    byName.set(slug, groups.set(quarter.id, group));
  }

  let count = 0;
  for (const [slug, groups] of byName) {
    // The plain slug goes to the one whose Quarter has the same name.
    const [first, ...rest] = [...groups.values()].sort(
      (a, b) =>
        Number(b.quarter.nameEl === b.nameEl) - Number(a.quarter.nameEl === a.nameEl) ||
        a.quarter.slug.localeCompare(b.quarter.slug),
    );
    const slugged = [
      { slug, group: first! },
      ...rest.map((group) => ({ slug: `${slug}-${group.quarter.slug}`, group })),
    ];
    for (const { slug: s, group } of slugged) {
      await upsert(client, 'neighbourhood', {
        slug: s,
        nameEl: group.nameEl,
        nameEn: group.nameEn,
        geoms: group.geoms,
        source: CITY,
        version: file.version,
        extra: {
          district_id: group.quarter.districtId,
          quarter_id: group.quarter.id,
          municipality_id: athensId,
        },
      });
      count++;
    }
  }
  return count;
}

export async function seedPlaces(client: pg.Pool | pg.Client, dir = DEFAULT_SEED_DIR) {
  const { athensId, cityDistricts, municipalities, districts } = await seedBoundaries(client, dir);
  const quarters = await seedQuarters(client, dir, athensId, cityDistricts);
  const neighbourhoods = await seedNeighbourhoods(client, dir, athensId, quarters);

  // City Notes already stored follow the boundaries just written.
  const db = drizzle(client, { schema });
  const notes = await client.query<{ id: string }>('select id from city_note');
  for (const n of notes.rows) await recomputePlace(db, n.id);

  return { municipalities, districts, quarters: quarters.size, neighbourhoods };
}
