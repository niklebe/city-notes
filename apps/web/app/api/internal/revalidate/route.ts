// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
// Internal: the worker's `settle` (and Owner actions) drop cached public data here. The shared
// secret is checked by Hono's bearer-auth middleware.
import { Hono } from 'hono';
import { bearerAuth } from 'hono/bearer-auth';
import { revalidateTag } from 'next/cache';
import { parseRevalidateTags } from '@city-notes/core/revalidate';
import { privateNoStore } from '@/lib/cache-headers';
import { serverEnv } from '@/lib/env';

const app = new Hono().post(
  '*',
  // Built per request: `next build` has no environment.
  (c, next) => bearerAuth({ token: serverEnv().REVALIDATE_SECRET })(c, next),
  async (c) => {
    const tags = parseRevalidateTags(await c.req.json().catch(() => null));
    if (!tags) return c.json({ error: 'invalid-tags' }, 400);
    // expire: 0 drops the entry now, so the next request renders fresh data (not stale-then-refresh).
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
    return c.body(null, 204);
  },
);

export async function POST(request: Request) {
  const res = await app.fetch(request);
  return new Response(res.body, { status: res.status, headers: privateNoStore(res.headers) });
}
