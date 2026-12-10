// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
// @feature Design Review (public-visual-design)
// Before the e2e run: bring the compose stack's database up to the current schema, make the
// example file's Owner the account, forget earlier sign-in attempts, and sign in once.
import path from 'node:path';
import { setOwnerAccount } from '@city-notes/core/auth/owner-account';
import { createDb } from '@city-notes/core/db';
import { rateLimit } from '@city-notes/core/db/auth-schema';
import { prepareDatabase } from '@city-notes/core/db/prepare';
import { resolveCity } from '@city-notes/core/city';
import { type FullConfig, request } from '@playwright/test';
import { envExample } from '../playwright.config';
import { OWNER, OWNER_STATE } from './owner-session';

export default async function globalSetup(config: FullConfig) {
  const dir = path.resolve(import.meta.dirname, '../../../packages/core/drizzle');
  await prepareDatabase(envExample.DATABASE_URL!, resolveCity(envExample.CITY), {
    migrationsFolder: dir,
    seed: false,
  });
  const { db, pool } = createDb(envExample.DATABASE_URL!, { max: 1 });
  try {
    await setOwnerAccount(db, OWNER);
    await db.delete(rateLimit);
  } finally {
    await pool.end();
  }
  const baseURL = config.projects[0]!.use.baseURL!;
  const web = await request.newContext({ baseURL, extraHTTPHeaders: { origin: baseURL } });
  const res = await web.post('/api/auth/sign-in/email', { data: OWNER });
  if (!res.ok()) throw new Error(`e2e Owner sign-in failed: ${res.status()} ${await res.text()}`);
  await web.storageState({ path: OWNER_STATE });
  await web.dispose();
}
