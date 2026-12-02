// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// Entry point bundled to dist/migrate.js and run by both image entrypoints before the server:
// prepare the database for the city of CITY (under the advisory lock): migrations, the city and
// its Site Languages, and the place boundaries.
import path from 'node:path';
import { resolveCity } from '../city';
import { prepareDatabase } from './prepare';

const url = process.env.DATABASE_URL;
const folder = process.env.MIGRATIONS_DIR ?? path.resolve(process.cwd(), 'drizzle');

if (!url) {
  console.error('migrate: DATABASE_URL is not set');
  process.exit(1);
}

async function main(databaseUrl: string) {
  const city = resolveCity(process.env.CITY);
  const { applied, places: n } = await prepareDatabase(databaseUrl, city, {
    migrationsFolder: folder,
    citiesDir: process.env.CITIES_DIR,
    seed: process.env.SKIP_PLACE_SEED !== '1',
  });
  console.log(`migrate: ${applied === 0 ? 'up to date' : `applied ${applied} migration(s)`}`);
  console.log(`migrate: ${city.id} (${city.languages.join(', ')})`);
  if (n)
    console.log(
      `migrate: places seeded (${n.municipalities} municipalities, ${n.districts} districts, ` +
        `${n.quarters} quarters, ${n.neighbourhoods} neighbourhoods)`,
    );
}

main(url).catch((err: unknown) => {
  console.error('migrate: failed', err);
  process.exit(1);
});
