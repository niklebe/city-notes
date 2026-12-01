// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// Entry point bundled to dist/migrate.js and run by both image entrypoints before the server:
// apply migrations (under the advisory lock), then upsert the City of Athens place polygons.
import path from 'node:path';
import pg from 'pg';
import { seedPlaces } from '../places-seed';
import { runMigrations } from './migrate';

const url = process.env.DATABASE_URL;
const folder = process.env.MIGRATIONS_DIR ?? path.resolve(process.cwd(), 'drizzle');
const seedDir = process.env.SEED_DIR ?? path.resolve(process.cwd(), 'seed/athens');

if (!url) {
  console.error('migrate: DATABASE_URL is not set');
  process.exit(1);
}

async function main(databaseUrl: string) {
  const { applied } = await runMigrations(databaseUrl, folder);
  console.log(`migrate: ${applied === 0 ? 'up to date' : `applied ${applied} migration(s)`}`);
  if (process.env.SKIP_PLACE_SEED === '1') return;
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const n = await seedPlaces(client, seedDir);
    console.log(
      `migrate: places seeded (${n.districts} districts, ${n.neighbourhoods} neighbourhoods)`,
    );
  } finally {
    await client.end();
  }
}

main(url).catch((err: unknown) => {
  console.error('migrate: failed', err);
  process.exit(1);
});
