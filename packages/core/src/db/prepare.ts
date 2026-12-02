// @feature City Configuration (city-configuration)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Places (city-note-places)
// @feature Map And List Browsing (browse-map-and-list)
// Makes a database ready for one city: checks that it is not another city's, applies migrations,
// records the city and its Site Languages, writes the Category names, seeds the places and
// rebuilds the search documents.
import type pg from 'pg';
import { CityError, type City } from '../city';
import { seedPlaces, type PlaceCounts } from '../places-seed';
import { CATEGORY_IDS, CATEGORY_LABELS } from '../taxonomy';
import { runMigrations } from './migrate';

/** Refuse, before anything changes, a database of another city or a search config it lacks. */
async function check(client: pg.Client, city: City) {
  const table = await client.query<{ t: string | null }>(
    `select to_regclass('public.deployment')::text as t`,
  );
  if (table.rows[0]!.t) {
    const res = await client.query<{ city_id: string }>('select city_id from deployment');
    const owner = res.rows[0]?.city_id;
    if (owner && owner !== city.id)
      throw new CityError(
        `this database belongs to the "${owner}" city and CITY is "${city.id}"; nothing was changed`,
      );
  }
  for (const [code, { searchConfig }] of Object.entries(city.languageDefs)) {
    const res = await client.query('select 1 from pg_ts_config where cfgname = $1', [searchConfig]);
    if (!res.rowCount)
      throw new CityError(
        `languages.${code}.searchConfig: Postgres has no text search configuration "${searchConfig}"`,
      );
  }
}

/** The city, its Site Languages and the Category names in them. */
async function record(client: pg.Client, city: City) {
  await client.query('begin');
  try {
    await client.query(
      `insert into deployment (city_id, local_search_config) values ($1, $2)
       on conflict (singleton) do update set local_search_config = excluded.local_search_config`,
      [city.id, city.languageDefs[city.localLanguage]!.searchConfig],
    );
    await client.query('delete from site_language');
    for (const code of city.languages) {
      await client.query('insert into site_language (code, search_config) values ($1, $2)', [
        code,
        city.languageDefs[code]!.searchConfig,
      ]);
    }
    for (const id of CATEGORY_IDS) {
      const names = Object.fromEntries(city.languages.map((l) => [l, CATEGORY_LABELS[id][l]]));
      await client.query(
        `insert into category_name (id, names) values ($1, $2)
         on conflict (id) do update set names = excluded.names`,
        [id, JSON.stringify(names)],
      );
    }
    await client.query('commit');
  } catch (err) {
    await client.query('rollback');
    throw err;
  }
}

export async function prepareDatabase(
  databaseUrl: string,
  city: City,
  opts: { migrationsFolder: string; citiesDir?: string; seed?: boolean },
): Promise<{ applied: number; places: PlaceCounts | null }> {
  let places: PlaceCounts | null = null;
  const { applied } = await runMigrations(databaseUrl, opts.migrationsFolder, {
    before: (client) => check(client, city),
    after: async (client) => {
      await record(client, city);
      if (opts.seed !== false) places = await seedPlaces(client, city, opts.citiesDir);
      // The search documents follow the languages and names just written.
      await client.query('update city_note set id = id');
    },
  });
  return { applied, places };
}
