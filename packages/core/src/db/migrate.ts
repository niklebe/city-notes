// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
// Apply pending Drizzle migrations under a Postgres advisory lock (design.md D15), so two
// containers starting together never migrate at the same time: the second waits, then finds
// nothing to do. A failing migration throws, and the CLI exits non-zero so the new container
// never becomes healthy and Coolify keeps the previous one serving.
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

/** Arbitrary constant shared by every migrator of this app. */
export const MIGRATION_LOCK_KEY = 727_001;

async function appliedCount(client: pg.Client): Promise<number> {
  const res = await client
    .query<{ n: string }>(`select count(*)::text as n from drizzle.__drizzle_migrations`)
    .catch(() => ({ rows: [{ n: '0' }] }));
  return Number(res.rows[0]?.n ?? 0);
}

/** Work done under the same lock: `before` may refuse the database untouched. */
export type MigrationSteps = {
  before?: (client: pg.Client) => Promise<void>;
  after?: (client: pg.Client) => Promise<void>;
};

export async function runMigrations(
  databaseUrl: string,
  migrationsFolder: string,
  steps: MigrationSteps = {},
): Promise<{ applied: number }> {
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query('select pg_advisory_lock($1)', [MIGRATION_LOCK_KEY]);
    try {
      await steps.before?.(client);
      const before = await appliedCount(client);
      await migrate(drizzle(client), { migrationsFolder });
      const after = await appliedCount(client);
      await steps.after?.(client);
      return { applied: after - before };
    } finally {
      await client.query('select pg_advisory_unlock($1)', [MIGRATION_LOCK_KEY]);
    }
  } finally {
    await client.end();
  }
}
