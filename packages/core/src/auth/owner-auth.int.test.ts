// @feature Platform Infrastructure (platform-infrastructure)
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { rateLimit, session, user } from '../db/auth-schema';
import { startMigratedDb } from '../testing/postgres';
import { setOwnerAccount } from './owner-account';
import { createOwnerAuth, DISABLED_AUTH_PATHS, OWNER_SESSION_MAX_AGE_S } from './owner-auth';

const ORIGIN = 'http://localhost:3000';
const EMAIL = 'owner@example.com';
const PASSWORD = 'correct-horse-battery-staple';
const SECRET = 'kZ8q2Vn5Xw0yRb7Jt4Hs9Lc1Pf6Md3Ga+Ee/Uo=Ti';

let pg: Awaited<ReturnType<typeof startMigratedDb>>;

beforeAll(async () => {
  pg = await startMigratedDb();
});
afterAll(() => pg?.stop());
beforeEach(async () => {
  await pg.db.delete(user);
  await pg.db.delete(rateLimit);
});

const served = (baseUrl = ORIGIN) => createOwnerAuth({ db: pg.db, secret: SECRET, baseUrl });

function call(
  path: string,
  opts: { body?: unknown; cookie?: string; ip?: string; origin?: string; baseUrl?: string } = {},
) {
  const baseUrl = opts.baseUrl ?? ORIGIN;
  const headers: Record<string, string> = {
    origin: opts.origin ?? baseUrl,
    'cf-connecting-ip': opts.ip ?? '203.0.113.1',
  };
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.body) headers['content-type'] = 'application/json';
  return served(baseUrl).handler(
    new Request(`${baseUrl}/api/auth${path}`, {
      method: opts.body ? 'POST' : 'GET',
      headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    }),
  );
}

const signIn = (password = PASSWORD, opts: Parameters<typeof call>[1] & { email?: string } = {}) =>
  call('/sign-in/email', { ...opts, body: { email: opts.email ?? EMAIL, password } });

const cookieOf = (res: Response) => res.headers.get('set-cookie')!.split(';')[0]!;

const sessionFor = (cookie: string) =>
  served().api.getSession({ headers: new Headers({ cookie }) });

const createOwner = () => setOwnerAccount(pg.db, { email: EMAIL, password: PASSWORD });

describe('the served Owner authentication', () => {
  it('signs the Owner in with the right credentials', async () => {
    await createOwner();
    const res = await signIn();
    expect(res.status).toBe(200);
    expect((await sessionFor(cookieOf(res)))?.user.email).toBe(EMAIL);
  });

  it('refuses a wrong password and an unknown email the same way, with no session', async () => {
    await createOwner();
    const wrong = await signIn('not-the-password-at-all');
    const unknown = await signIn(PASSWORD, { email: 'someone@example.com' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await unknown.json()).toEqual(await wrong.json());
    expect(await pg.db.select().from(session)).toHaveLength(0);
  });

  it('refuses a request from another origin', async () => {
    await createOwner();
    const res = await call('/sign-in/email', {
      body: { email: EMAIL, password: PASSWORD },
      cookie: 'cn.other=1',
      origin: 'https://evil.example',
    });
    expect(res.status).toBe(403);
  });

  it('lets nobody register or reset the password', async () => {
    await createOwner();
    const signUp = await call('/sign-up/email', {
      body: { email: 'new@example.com', password: PASSWORD, name: 'New' },
    });
    const reset = await call('/request-password-reset', { body: { email: EMAIL } });
    expect([signUp.status, reset.status]).toEqual([404, 404]);
    await expect(
      served().api.signUpEmail({
        body: { email: 'new@example.com', password: PASSWORD, name: 'New' },
      }),
    ).rejects.toThrow();
    expect(await pg.db.select().from(user)).toHaveLength(1);
  });

  it('answers 404 on every account endpoint the app does not use', async () => {
    const paths = Object.values(served().api)
      .map((endpoint) => (endpoint as { path?: string }).path)
      .filter((p): p is string => !!p);
    const used = ['/sign-in/email', '/get-session', '/sign-out'];
    // disabledPaths matches exact strings, so these two cannot be listed; the web app mounts only
    // the used paths. A new endpoint after an upgrade fails here until it is classified.
    expect(paths.filter((p) => p.includes(':')).sort()).toEqual([
      '/callback/:id',
      '/reset-password/:token',
    ]);
    const unused = paths.filter((p) => !p.includes(':') && !used.includes(p));
    expect(unused.sort()).toEqual([...DISABLED_AUTH_PATHS].sort());
    for (const path of unused) {
      expect([path, (await call(path)).status]).toEqual([path, 404]);
      expect([path, (await call(path, { body: {} })).status]).toEqual([path, 404]);
    }
  });

  it('gives no session for an altered cookie', async () => {
    await createOwner();
    const cookie = cookieOf(await signIn());
    const [name, value] = cookie.split('=') as [string, string];
    const [token, signature] = decodeURIComponent(value).split('.') as [string, string];
    const flipped = (signature.startsWith('A') ? 'B' : 'A') + signature.slice(1);
    expect(await sessionFor(`${name}=${encodeURIComponent(`${token}.${flipped}`)}`)).toBeNull();
    expect(await sessionFor(`${name}=${token}`)).toBeNull();
  });

  it('refuses the sixth attempt in 15 minutes, across restarts, per client address', async () => {
    await createOwner();
    for (let i = 0; i < 5; i++) expect((await signIn('not-the-password-at-all')).status).toBe(401);
    // Each call builds a new instance: the count is in Postgres.
    expect((await signIn()).status).toBe(429);
    expect((await signIn(PASSWORD, { ip: '198.51.100.7' })).status).toBe(200);
  });

  it('sets an HTTP-only cookie for a year, Secure on an https origin', async () => {
    await createOwner();
    const plain = (await signIn()).headers.get('set-cookie')!;
    expect(plain).toMatch(/^cn\.session_token=/);
    expect(plain).toContain('HttpOnly');
    expect(plain).toContain(`Max-Age=${OWNER_SESSION_MAX_AGE_S}`);
    expect(plain).toContain('SameSite=Lax');
    const secure = (await signIn(PASSWORD, { baseUrl: 'https://athens.example' })).headers.get(
      'set-cookie',
    )!;
    expect(secure).toMatch(/^__Secure-cn\.session_token=/);
    expect(secure).toContain('Secure');
  });
});
