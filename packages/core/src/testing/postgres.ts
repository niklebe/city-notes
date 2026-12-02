// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
// Integration-test helper: a throwaway PostGIS container prepared for a city (migrations, Site
// Languages and Category names; places are seeded by the tests that need them).
import path from 'node:path';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { City } from '../city';
import { createDb } from '../db';
import { prepareDatabase } from '../db/prepare';
import { athens } from './cities';

export const MIGRATIONS_DIR = path.resolve(import.meta.dirname, '../../drizzle');
export const POSTGIS_IMAGE = 'postgis/postgis:17-3.5';

export async function startPostgis(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer(POSTGIS_IMAGE).start();
}

export async function startMigratedDb(city: City = athens()) {
  const container = await startPostgis();
  const url = container.getConnectionUri();
  await prepareDatabase(url, city, { migrationsFolder: MIGRATIONS_DIR, seed: false });
  const { db, pool } = createDb(url, { max: 4 });
  return {
    container,
    url,
    db,
    pool,
    async stop() {
      await pool.end();
      await container.stop();
    },
  };
}
