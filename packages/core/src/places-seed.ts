// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// Seeds District and Neighbourhood polygons from the City of Athens open geodata
// (gis.cityofathens.gr, CC BY 3.0 GR: credit "Δήμος Αθηναίων"). Districts are the 7 Municipal
// Communities (Δημοτικές Κοινότητες); Neighbourhoods are the 129 official Γειτονιές plus 15
// unofficial areas (parks, Syntagma, the Acropolis) so every point in the city gets a name.
// Idempotent: upserts by slug, merging same-named pieces into one MultiPolygon.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type pg from 'pg';

type Feature = { properties: Record<string, string | number | null>; geometry: unknown };
type Collection = { source: string; layer: string; fetched: string; features: Feature[] };

const SOURCE = 'gis.cityofathens.gr';

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** "NEAPOLI I" -> "Neapoli I"; keeps Roman numerals upper case. */
export function titleCaseEn(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/\b(Ii|Iii|Iv|Vi|I|V)\b/g, (r) => r.toUpperCase());
}

const ordinalEn = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

function load(dir: string, file: string): Collection {
  return JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
}

export const DEFAULT_SEED_DIR = path.resolve(import.meta.dirname, '../seed/athens');

export async function seedPlaces(client: pg.Pool | pg.Client, dir = DEFAULT_SEED_DIR) {
  const dk = load(dir, 'dimotikes_koinotites.geojson');
  const geit = load(dir, 'geitonies.geojson');
  const dkVersion = `${dk.layer}@${dk.fetched}`;
  const geitVersion = `${geit.layer}@${geit.fetched}`;

  const districtIds = new Map<string, number>(); // "2η ΔΚ" -> id
  for (const f of dk.features) {
    const no = Number(f.properties.no);
    const res = await client.query<{ id: number }>(
      `insert into district (slug, name_el, name_en, geom, source, source_version)
       values ($1, $2, $3, ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON($4), 4326)), $5, $6)
       on conflict (slug) do update set name_el = excluded.name_el, name_en = excluded.name_en,
         geom = excluded.geom, source = excluded.source, source_version = excluded.source_version
       returning id`,
      [
        `dk-${no}`,
        `${no}η Δημοτική Κοινότητα`,
        `${ordinalEn(no)} Municipal Community`,
        JSON.stringify(f.geometry),
        SOURCE,
        dkVersion,
      ],
    );
    districtIds.set(String(f.properties.name), res.rows[0]!.id);
  }

  const groups = new Map<string, { nameEl: string; nameEn: string; dk: string; geoms: string[] }>();
  for (const f of geit.features) {
    const p = f.properties;
    const named = p.geitonia && p.geitonia !== '--';
    const nameEl = String(named ? p.geitonia : p.name_place);
    const nameEn = titleCaseEn(String(named ? p.geiton_en : p.name_pl_en));
    const slug = slugify(nameEn) || slugify(nameEl);
    const g = groups.get(slug) ?? { nameEl, nameEn, dk: String(p.dk), geoms: [] };
    g.geoms.push(JSON.stringify(f.geometry));
    groups.set(slug, g);
  }

  for (const [slug, g] of groups) {
    await client.query(
      `insert into neighbourhood (slug, name_el, name_en, district_id, geom, source, source_version)
       values ($1, $2, $3, $4,
         ST_Multi(ST_Union(ARRAY(select ST_SetSRID(ST_GeomFromGeoJSON(x), 4326) from unnest($5::text[]) x))),
         $6, $7)
       on conflict (slug) do update set name_el = excluded.name_el, name_en = excluded.name_en,
         district_id = excluded.district_id, geom = excluded.geom,
         source = excluded.source, source_version = excluded.source_version`,
      [slug, g.nameEl, g.nameEn, districtIds.get(g.dk) ?? null, g.geoms, SOURCE, geitVersion],
    );
  }
  return { districts: dk.features.length, neighbourhoods: groups.size };
}
