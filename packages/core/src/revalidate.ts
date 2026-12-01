// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// Worker -> web cache invalidation (design.md D12): the worker POSTs data-cache tags to an
// internal route guarded by REVALIDATE_SECRET; the route calls revalidateTag for each.
import { z } from 'zod';
import { secretMatches } from './auth';

export const REVALIDATE_PATH = '/api/internal/revalidate';

/** The public list, or one City Note. */
const TAG = /^(city-notes|city-note-[0-9a-f-]{36})$/;
const bodySchema = z.object({ tags: z.array(z.string().regex(TAG)).min(1).max(20) });

export type RevalidateRequest =
  { ok: true; tags: string[] } | { ok: false; status: 400 | 401; error: string };

export function parseRevalidateRequest(
  authorization: string | null,
  body: unknown,
  secret: string,
): RevalidateRequest {
  const token = authorization?.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token || !secretMatches(token, secret))
    return { ok: false, status: 401, error: 'unauthorized' };
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return { ok: false, status: 400, error: 'invalid-tags' };
  return { ok: true, tags: [...new Set(parsed.data.tags)] };
}

export function createRevalidateClient(
  baseUrl: string,
  secret: string,
  fetchImpl: typeof fetch = fetch,
) {
  const url = new URL(REVALIDATE_PATH, baseUrl).toString();
  return async (tags: string[]) => {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`revalidate failed: ${res.status}`);
  };
}
