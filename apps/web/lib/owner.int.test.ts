// @feature Owner Dashboard (owner-dashboard)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// Every Owner page, Server Action and route handler refuses a request without a session. The files
// are discovered, so a new one is covered (or fails here until it is classified).
import { setOwnerAccount } from '@city-notes/core/auth/owner-account';
import { startMigratedDb } from '@city-notes/core/testing/postgres';
import { isValidElement, type ReactElement, type ReactNode, Suspense } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({ headers: async () => request.headers }));
vi.mock('next/server', () => ({ connection: async () => {} }));

const ORIGIN = 'http://localhost:3000';
const OWNER = { email: 'owner@example.com', password: 'correct-horse-battery-staple' };
/** Route handlers anyone may call. Everything else under app/api must refuse a Viewer. */
const PUBLIC_ROUTES = [
  '../app/api/auth/get-session/route.ts',
  '../app/api/auth/sign-in/email/route.ts',
  '../app/api/auth/sign-out/route.ts',
  '../app/api/feedback/suggestions/route.ts',
  '../app/api/feedback/votes/route.ts',
  '../app/api/health/route.ts',
  '../app/api/internal/revalidate/route.ts',
  '../app/api/map/route.ts',
  '../app/api/notes/[id]/route.ts',
  '../app/api/notes/route.ts',
];

type Module = Record<string, (...args: unknown[]) => unknown>;
const routes = import.meta.glob<Module>('../app/api/**/route.ts');
// `(owner)` reads as a glob group, so these search the whole app and filter.
const actions = import.meta.glob<Module>('../app/**/actions.ts');
const pages = import.meta.glob<Module>('../app/**/page.tsx');
const ownerRoutes = Object.keys(routes).filter((f) => !PUBLIC_ROUTES.includes(f));
const ownerPages = Object.keys(pages).filter(
  (f) => f.includes('/(owner)/[lang]/owner/') && !f.includes('/sign-in/'),
);

let pg: Awaited<ReturnType<typeof startMigratedDb>>;

beforeAll(async () => {
  pg = await startMigratedDb();
  Object.assign(process.env, {
    DATABASE_URL: pg.url,
    REDIS_URL: 'redis://127.0.0.1:1',
    S3_ENDPOINT: 'http://127.0.0.1:1',
    S3_REGION: 'test',
    S3_ACCESS_KEY_ID: 'test',
    S3_SECRET_ACCESS_KEY: 'test',
    S3_BUCKET_PHOTOS: 'test',
    REVALIDATE_SECRET: 'r'.repeat(32),
    BETTER_AUTH_SECRET: 'kZ8q2Vn5Xw0yRb7Jt4Hs9Lc1Pf6Md3Ga',
    TURNSTILE_SECRET_KEY: 'test',
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test',
    IP_HASH_SALT: 'i'.repeat(16),
    SITE_URL: ORIGIN,
  });
  await setOwnerAccount(pg.db, OWNER);
});
afterAll(async () => {
  await (globalThis as { __raDb?: { pool: { end(): Promise<void> } } }).__raDb?.pool.end();
  await pg?.stop();
});

/** The component a page renders inside its Suspense boundary, where the guard runs. */
function suspended(node: ReactNode): ReactElement | undefined {
  if (Array.isArray(node)) return node.map(suspended).find(Boolean);
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === Suspense) return node.props.children as ReactElement;
  return suspended(node.props.children);
}

describe('without an Owner session', () => {
  it('finds the Owner routes, actions and pages', () => {
    expect(ownerRoutes.sort()).toEqual([
      '../app/api/owner/notes/[id]/location/route.ts',
      '../app/api/upload/route.ts',
    ]);
    expect(Object.keys(actions)).toHaveLength(2);
    expect(ownerPages).toHaveLength(5);
  });

  it.each(ownerRoutes)('%s answers 401', async (file) => {
    const handlers = Object.entries(await routes[file]!()).filter(([k]) => /^[A-Z]+$/.test(k));
    expect(handlers.length).toBeGreaterThan(0);
    for (const [method, handler] of handlers) {
      for (const cookie of ['', 'cn.session_token=forged.forged']) {
        const res = (await handler(
          new Request(`${ORIGIN}/api/x`, { method, headers: { cookie } }),
          { params: Promise.resolve({ id: 'x' }) },
        )) as Response;
        expect(res.status).toBe(401);
        expect(res.headers.get('cache-control')).toBe('private, no-store');
      }
    }
  });

  it.each(Object.keys(actions))('every action in %s throws', async (file) => {
    const exported = Object.values(await actions[file]!()).filter((v) => typeof v === 'function');
    expect(exported.length).toBeGreaterThan(0);
    for (const action of exported) {
      await expect(action('el', 'x', new FormData())).rejects.toThrow('Owner sign-in required');
    }
  });

  const localePages = ownerPages.flatMap((file) => ['el', 'en'].map((lang) => [file, lang]));

  it.each(localePages)('%s (%s) redirects to that sign-in', async (file, lang) => {
    const props = { params: Promise.resolve({ lang, id: 'x' }), searchParams: Promise.resolve({}) };
    const inner = suspended((await pages[file]!()).default!(props) as ReactNode);
    expect(inner).toBeDefined();
    const component = inner!.type as (p: unknown) => Promise<unknown>;
    await expect(component(inner!.props)).rejects.toMatchObject({
      digest: expect.stringContaining(`;/${lang}/owner/sign-in;`),
    });
  });
});

/** Where the installed app's start address sends the current request. */
async function startsAt(lang: string) {
  const { GET } = await import('../app/(public)/[lang]/start/route');
  const res = await GET(new Request(`${ORIGIN}/${lang}/start`), {
    params: Promise.resolve({ lang }),
  });
  expect(res.status).toBe(307);
  expect(res.headers.get('cache-control')).toBe('private, no-store');
  return res.headers.get('location');
}

describe('with an Owner session', () => {
  it('lets the guards through and starts the app on the dashboard', async () => {
    expect(await startsAt('el')).toBe('/el');
    const { handleAuth } = await import('./auth');
    const { ownerGuard, requireOwner } = await import('./owner');
    const res = await handleAuth(
      new Request(`${ORIGIN}/api/auth/sign-in/email`, {
        method: 'POST',
        headers: { origin: ORIGIN, 'content-type': 'application/json' },
        body: JSON.stringify(OWNER),
      }),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    request.headers = new Headers({ cookie: res.headers.get('set-cookie')!.split(';')[0]! });
    await expect(requireOwner()).resolves.toBeUndefined();
    expect(await ownerGuard(new Request(ORIGIN, { headers: request.headers }))).toBeNull();
    expect(await startsAt('el')).toBe('/el/owner');
  });
});
