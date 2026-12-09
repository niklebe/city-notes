// @feature City Configuration (city-configuration)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Places (city-note-places)
// A database holding Greek and English rows from before Site Languages were configured, migrated
// and prepared for a city; and the refusals that must leave a database untouched.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { athens, fixtureCity } from '../testing/cities';
import { MIGRATIONS_DIR, startPostgis } from '../testing/postgres';
import { runMigrations } from './migrate';
import { prepareDatabase } from './prepare';

let container: StartedPostgreSqlContainer;
beforeAll(async () => {
  container = await startPostgis();
});
afterAll(async () => container?.stop());

const NOTE = '11111111-1111-4111-8111-111111111111';

/** The migrations as they were before Site Languages: up to 0008. */
function migrationsBefore() {
  const dir = mkdtempSync(path.join(tmpdir(), 'city-notes-migrations-'));
  cpSync(MIGRATIONS_DIR, dir, { recursive: true });
  const journalPath = path.join(dir, 'meta/_journal.json');
  const journal = JSON.parse(readFileSync(journalPath, 'utf8'));
  journal.entries = journal.entries.slice(0, 9);
  writeFileSync(journalPath, JSON.stringify(journal));
  return dir;
}

async function newDatabase(name: string) {
  const admin = new pg.Client({ connectionString: container.getConnectionUri() });
  await admin.connect();
  await admin.query(`create database ${name}`);
  await admin.end();
  const url = new URL(container.getConnectionUri());
  url.pathname = `/${name}`;
  return url.toString();
}

async function query(url: string, text: string) {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    return (await client.query(text)).rows;
  } finally {
    await client.end();
  }
}

const OLD_ROWS = `
  insert into municipality (slug, name_el, name_en, geom, source, source_version)
    values ('athens', 'ΑΘΗΝΑΙΩΝ', 'Athens',
      ST_Multi(ST_MakeEnvelope(23.7, 37.9, 23.8, 38.0, 4326)), 'test', '1');
  insert into district (slug, name_el, name_en, geom, source, source_version)
    select 'dk-x', 'Κοινότητα', 'Community', geom, 'test', '1' from municipality;
  insert into quarter (slug, name_el, name_en, source, source_version)
    values ('athens-q', 'Συνοικία', 'Quarter', 'openstreetmap', 'reverse');
  insert into neighbourhood (slug, name_el, name_en, source, source_version)
    values ('athens-n', 'Γειτονιά', 'Hood', 'openstreetmap', 'reverse');
  insert into city_note (id, status, captured_at, location, location_source, original_ext, remark,
      address_road_el, address_road_en, address_postcode, geocoded_at, geocode_result,
      override_caption_en, override_joke_en)
    values ('${NOTE}', 'published', now(), ST_SetSRID(ST_MakePoint(23.7347, 37.9866), 4326),
      'device', 'jpg', 'Σχόλιο', 'Τοσίτσα', 'Tositsa', '106 83', now(),
      '{"quarter":{"el":"Εξάρχεια","en":"Exarcheia"},"neighbourhood":null,"raw":{"el":{"a":1},"en":null}}',
      'An overridden caption.', 'An overridden joke.');
  insert into judgement (id, note_id, model, prompt_version, taxonomy_version, category,
      caption_el, caption_en, joke_el, joke_en)
    values ('22222222-2222-4222-8222-222222222222', '${NOTE}', 'm', 'p', 't', 'pothole',
      'Λακούβα.', 'Pothole.', 'Αστείο.', 'Joke.');
  update city_note set current_judgement_id = '22222222-2222-4222-8222-222222222222';
`;

describe('a database from before Site Languages', () => {
  let url: string;
  beforeAll(async () => {
    url = await newDatabase('old_rows');
    await runMigrations(url, migrationsBefore());
    await query(url, OLD_ROWS);
    await prepareDatabase(url, athens(), { migrationsFolder: MIGRATIONS_DIR, seed: false });
  });

  it('keeps every text but the Jokes, now by language code', async () => {
    const [note] = await query(url, 'select * from public_city_note');
    expect(note).toMatchObject({
      caption: { el: 'Λακούβα.', en: 'An overridden caption.' },
      caption_override: { en: 'An overridden caption.' },
      address_road_local: 'Τοσίτσα',
      address_road_latin: 'Tositsa',
      address_postcode: '106 83',
    });
    expect(note).not.toHaveProperty('joke');
    const [stored] = await query(url, 'select geocode_result, override_caption from city_note');
    expect(stored).toEqual({
      geocode_result: {
        quarter: { local: 'Εξάρχεια', latin: 'Exarcheia' },
        neighbourhood: null,
        raw: { local: { a: 1 }, en: null },
      },
      override_caption: { en: 'An overridden caption.' },
    });
    for (const [table, names] of [
      ['municipality', { el: 'ΑΘΗΝΑΙΩΝ', en: 'Athens' }],
      ['district', { el: 'Κοινότητα', en: 'Community' }],
      ['quarter', { el: 'Συνοικία', en: 'Quarter' }],
      ['neighbourhood', { el: 'Γειτονιά', en: 'Hood' }],
    ] as const)
      expect(await query(url, `select names from ${table}`), table).toEqual([{ names }]);
  });

  it('adopts the selected city and makes the rows searchable again', async () => {
    expect(await query(url, 'select city_id from deployment')).toEqual([{ city_id: 'athens' }]);
    expect(await query(url, 'select code, search_config from site_language order by code')).toEqual(
      [
        { code: 'el', search_config: 'greek' },
        { code: 'en', search_config: 'english' },
      ],
    );
    for (const q of ['λακουβα', 'overridden caption', 'tositsa', 'τοσιτσα', '10683'])
      expect(
        await query(url, `select id from city_note where search_doc @@ city_search_query('${q}')`),
        q,
      ).toHaveLength(1);
  });

  it('refuses a changed city, naming both and changing nothing', async () => {
    const before = await query(url, 'select * from city_note');
    await expect(
      prepareDatabase(url, fixtureCity(), { migrationsFolder: MIGRATIONS_DIR }),
    ).rejects.toThrow(/"athens".*"springfield"/);
    expect(await query(url, 'select * from city_note')).toEqual(before);
    expect(await query(url, 'select code from site_language order by code')).toHaveLength(2);
  });
});

describe('an unknown search configuration', () => {
  it('is refused before anything is migrated', async () => {
    const url = await newDatabase('bad_config');
    const city = fixtureCity();
    city.languageDefs = { en: { ...city.languageDefs.en!, searchConfig: 'klingon' } };
    await expect(prepareDatabase(url, city, { migrationsFolder: MIGRATIONS_DIR })).rejects.toThrow(
      /no text search configuration "klingon"/,
    );
    expect(await query(url, "select to_regclass('public.city_note') as t")).toEqual([{ t: null }]);
  });
});
