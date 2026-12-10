// @feature Platform Infrastructure (platform-infrastructure)

import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { user } from '../db/auth-schema';
import { startMigratedDb } from '../testing/postgres';
import { setOwnerAccount } from './owner-account';
import { createOwnerAuth } from './owner-auth';

const first = { email: 'owner@example.com', password: 'correct-horse-battery-staple' };

let pg: Awaited<ReturnType<typeof startMigratedDb>>;

beforeAll(async () => {
  pg = await startMigratedDb();
});
afterAll(() => pg?.stop());
beforeEach(() => pg.db.delete(user));

const auth = () =>
  createOwnerAuth({ db: pg.db, secret: 'z'.repeat(20) + 'Q7!kd02mfPqLx9', baseUrl: 'http://x' });

/** Signs in server-side and returns the cookie, or null when refused. */
async function signIn(body: { email: string; password: string }) {
  try {
    const { headers } = await auth().api.signInEmail({ body, returnHeaders: true });
    return headers.get('set-cookie')!.split(';')[0]!;
  } catch {
    return null;
  }
}

const alive = async (cookie: string) =>
  (await auth().api.getSession({ headers: new Headers({ cookie }) })) !== null;

describe('setOwnerAccount', () => {
  it('replaces the account when the email changes, leaving exactly one', async () => {
    await setOwnerAccount(pg.db, first);
    const old = (await signIn(first))!;
    const next = { ...first, email: 'New.Owner@example.com' };
    expect(await setOwnerAccount(pg.db, next)).toBe('replaced');
    expect((await pg.db.select().from(user)).map((u) => u.email)).toEqual([
      'new.owner@example.com',
    ]);
    expect(await alive(old)).toBe(false);
    expect(await signIn(first)).toBeNull();
  });

  it('changes the password and ends earlier sessions', async () => {
    await setOwnerAccount(pg.db, first);
    const old = (await signIn(first))!;
    const next = { ...first, password: 'another-long-passphrase' };
    expect(await setOwnerAccount(pg.db, next)).toBe('password-changed');
    expect(await alive(old)).toBe(false);
    expect(await signIn(first)).toBeNull();
    expect(await signIn(next)).not.toBeNull();
  });
});
