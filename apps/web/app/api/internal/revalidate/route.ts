// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// Internal: the worker's `settle` (and Owner actions) drop cached public data here.
import { revalidateTag } from 'next/cache';
import { parseRevalidateRequest } from '@ra/core/revalidate';
import { privateNoStore } from '@/lib/cache-headers';
import { serverEnv } from '@/lib/env';

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const req = parseRevalidateRequest(
    request.headers.get('authorization'),
    body,
    serverEnv().REVALIDATE_SECRET,
  );
  if (!req.ok)
    return Response.json({ error: req.error }, { status: req.status, headers: privateNoStore() });
  // expire: 0 drops the entry now, so the next request renders fresh data (not stale-then-refresh).
  for (const tag of req.tags) revalidateTag(tag, { expire: 0 });
  return new Response(null, { status: 204, headers: privateNoStore() });
}
