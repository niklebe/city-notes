// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Places (city-note-places)
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MIGRATIONS_DIR, startPostgis } from '../testing/postgres';
import { athens } from '../testing/cities';
import { runMigrations } from './migrate';
import { prepareDatabase } from './prepare';

const CLI = path.resolve(import.meta.dirname, 'migrate-cli.ts');
const TSX = path.resolve(import.meta.dirname, '../../../../node_modules/.bin/tsx');

let pgc: StartedPostgreSqlContainer;
beforeAll(async () => {
  pgc = await startPostgis();
});
afterAll(async () => pgc?.stop());

function journalSize(dir: string): number {
  return JSON.parse(readFileSync(path.join(dir, 'meta/_journal.json'), 'utf8')).entries.length;
}

describe('runMigrations', () => {
  it('lets exactly one of two concurrent migrators apply the migrations', async () => {
    const url = pgc.getConnectionUri();
    const results = await Promise.all([
      runMigrations(url, MIGRATIONS_DIR),
      runMigrations(url, MIGRATIONS_DIR),
    ]);
    const applied = results.map((r) => r.applied).sort();
    expect(applied).toEqual([0, journalSize(MIGRATIONS_DIR)]);
  });

  it('exits non-zero when a migration fails', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'city-notes-migrations-'));
    cpSync(MIGRATIONS_DIR, dir, { recursive: true });
    const journalPath = path.join(dir, 'meta/_journal.json');
    const journal = JSON.parse(readFileSync(journalPath, 'utf8'));
    journal.entries.push({
      idx: journal.entries.length,
      version: '7',
      when: Date.now(),
      tag: '9999_broken',
      breakpoints: true,
    });
    writeFileSync(journalPath, JSON.stringify(journal));
    writeFileSync(path.join(dir, '9999_broken.sql'), 'SELECT * FROM table_that_does_not_exist;');

    const run = spawnSync(TSX, [CLI], {
      env: {
        ...process.env,
        CITY: 'athens',
        DATABASE_URL: pgc.getConnectionUri(),
        MIGRATIONS_DIR: dir,
        SKIP_PLACE_SEED: '1',
      },
      encoding: 'utf8',
    });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(/migrate: failed/);
  });
});

describe('migrating a database that holds City Notes', () => {
  it('applies the place migrations and keeps the City Note', async () => {
    // The journal as it was before the place levels: up to 0005.
    const dir = mkdtempSync(path.join(tmpdir(), 'city-notes-migrations-'));
    cpSync(MIGRATIONS_DIR, dir, { recursive: true });
    const journalPath = path.join(dir, 'meta/_journal.json');
    const journal = JSON.parse(readFileSync(journalPath, 'utf8'));
    journal.entries = journal.entries.slice(0, 6);
    writeFileSync(journalPath, JSON.stringify(journal));

    const admin = new pg.Client({ connectionString: pgc.getConnectionUri() });
    await admin.connect();
    await admin.query('create database with_notes');
    await admin.end();
    const url = new URL(pgc.getConnectionUri());
    url.pathname = '/with_notes';
    await runMigrations(url.toString(), dir);

    const client = new pg.Client({ connectionString: url.toString() });
    await client.connect();
    try {
      await client.query(
        `insert into city_note (id, captured_at, location, location_source, original_ext, status, remark)
         values (gen_random_uuid(), now(), ST_SetSRID(ST_MakePoint(23.7347, 37.9866), 4326),
                 'device', 'jpg', 'published', 'λακούβα')`,
      );
      const { applied } = await prepareDatabase(url.toString(), athens(), {
        migrationsFolder: MIGRATIONS_DIR,
        seed: false,
      });
      expect(applied).toBe(journalSize(MIGRATIONS_DIR) - 6);
      const res = await client.query(
        'select count(*)::int as n from public_city_note where search_text like $1',
        ['%λακουβα%'],
      );
      expect(res.rows[0]).toEqual({ n: 1 });
    } finally {
      await client.end();
    }
  });
});
