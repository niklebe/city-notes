// @feature Platform Infrastructure (platform-infrastructure)
// Entry point bundled to dist/migrate.js and run by both image entrypoints before the server.
import path from 'node:path';
import { runMigrations } from './migrate';

const url = process.env.DATABASE_URL;
const folder = process.env.MIGRATIONS_DIR ?? path.resolve(process.cwd(), 'drizzle');

if (!url) {
  console.error('migrate: DATABASE_URL is not set');
  process.exit(1);
}

runMigrations(url, folder)
  .then(({ applied }) => {
    console.log(`migrate: ${applied === 0 ? 'up to date' : `applied ${applied} migration(s)`}`);
  })
  .catch((err: unknown) => {
    console.error('migrate: failed', err);
    process.exit(1);
  });
