// @feature Platform Infrastructure (platform-infrastructure)
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MIGRATIONS_DIR, startPostgis } from '../testing/postgres';
import { runMigrations } from './migrate';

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
    const dir = mkdtempSync(path.join(tmpdir(), 'ra-migrations-'));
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
