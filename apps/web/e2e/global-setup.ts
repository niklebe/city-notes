// @feature Platform Infrastructure (platform-infrastructure)
// Bring the dev database (compose.dev.yml) up to the current schema before the e2e run.
import path from 'node:path';
import { runMigrations } from '@ra/core/db/migrate';
import { envExample } from '../playwright.config';

export default async function globalSetup() {
  const dir = path.resolve(import.meta.dirname, '../../../packages/core/drizzle');
  await runMigrations(envExample.DATABASE_URL!, dir);
}
