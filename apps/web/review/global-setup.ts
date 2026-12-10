// @feature Design Review (public-visual-design)
// @feature Platform Infrastructure (platform-infrastructure)
// Before a capture: refuse the dev stack, prepare the review database with the city's places
// (so Locations have names), remove what an earlier run left, then the e2e setup signs the
// Owner in.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { prepareDatabase } from '@city-notes/core/db/prepare';
import type { FullConfig } from '@playwright/test';
import e2eSetup from '../e2e/global-setup';
import { city, env, OUT } from './context';
import { reviewSeeder } from './seed';

export default async function globalSetup(config: FullConfig) {
  // .env.example's ports are the dev stack's. The review stack publishes its own, exported in
  // the shell (docs/development.md, "Design review capture"); without them the capture would
  // show and change the dev database.
  if (!process.env.DEV_POSTGRES_PORT || !process.env.DEV_S3_PORT || !process.env.DEV_REDIS_PORT) {
    throw new Error(
      'Design review capture: export the review stack ports (DEV_POSTGRES_PORT, DEV_REDIS_PORT, DEV_S3_PORT) first; see docs/development.md',
    );
  }
  const dir = path.resolve(import.meta.dirname, '../../../packages/core/drizzle');
  await prepareDatabase(env.DATABASE_URL!, city, { migrationsFolder: dir, seed: true });
  const seeder = reviewSeeder(env, city);
  try {
    await seeder.reset();
  } finally {
    await seeder.close();
  }
  mkdirSync(OUT, { recursive: true });
  await e2eSetup(config);
  // The server is up by now (the e2e setup signs in through it): drop what it cached from an
  // earlier run, so the empty pages are empty.
  const reset = reviewSeeder(env, city);
  try {
    await reset.revalidate(config.projects[0]!.use.baseURL!);
  } finally {
    await reset.close();
  }
}
