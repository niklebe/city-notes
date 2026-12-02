// @feature Platform Infrastructure (platform-infrastructure)
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { session, user } from '../db/auth-schema';
import { startMigratedDb } from '../testing/postgres';
import { OwnerAccountError, setOwnerAccount } from './owner-account';
import { createOwnerAuth } from './owner-auth';

const first = { email: 'owner@example.com', password: 'correct-horse-battery-staple' };
const run = promisify(execFile);
const core = path.resolve(import.meta.dirname, '../..');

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
  it('creates the account on first setup', async () => {
    expect(await setOwnerAccount(pg.db, first)).toBe('created');
    expect(await signIn(first)).not.toBeNull();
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

  it('refuses a 15-character password and leaves the account alone', async () => {
    await setOwnerAccount(pg.db, first);
    const old = (await signIn(first))!;
    await expect(
      setOwnerAccount(pg.db, { email: 'other@example.com', password: 'x'.repeat(15) }),
    ).rejects.toThrow(OwnerAccountError);
    expect(await alive(old)).toBe(true);
    expect(await pg.db.select().from(user)).toHaveLength(1);
  });

  it('with ifChanged keeps sessions and leaves none behind', async () => {
    await setOwnerAccount(pg.db, first, { ifChanged: true });
    const old = (await signIn(first))!;
    expect(await setOwnerAccount(pg.db, first, { ifChanged: true })).toBe('unchanged');
    expect(await alive(old)).toBe(true);
    expect(await pg.db.select().from(session)).toHaveLength(1);
    const next = { ...first, password: 'another-long-passphrase' };
    expect(await setOwnerAccount(pg.db, next, { ifChanged: true })).toBe('password-changed');
    expect(await alive(old)).toBe(false);
  });

  it('runs as the bundled command with plain node', async () => {
    await run('pnpm', ['exec', 'tsup'], { cwd: core });
    const env = {
      PATH: process.env.PATH,
      DATABASE_URL: pg.url,
      OWNER_EMAIL: first.email,
      OWNER_PASSWORD: first.password,
    };
    const ok = await run('node', ['dist/owner.js'], { cwd: core, env });
    expect(ok.stdout).toContain('owner: created');
    await expect(
      run('node', ['dist/owner.js'], { cwd: core, env: { ...env, OWNER_PASSWORD: 'short' } }),
    ).rejects.toMatchObject({ stderr: expect.stringContaining('at least 16 characters') });
  });
});
