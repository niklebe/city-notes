// @feature Platform Infrastructure (platform-infrastructure)
// Integration-test helper: a throwaway PostGIS container with all migrations applied.
import path from 'node:path';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDb } from '../db';

export const MIGRATIONS_DIR = path.resolve(import.meta.dirname, '../../drizzle');
export const POSTGIS_IMAGE = 'postgis/postgis:17-3.5';

export async function startPostgis(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer(POSTGIS_IMAGE).start();
}

export async function startMigratedDb() {
  const container = await startPostgis();
  const url = container.getConnectionUri();
  const { db, pool } = createDb(url, { max: 4 });
  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });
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
