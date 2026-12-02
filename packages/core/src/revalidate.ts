// @feature City Note Analysis (city-note-analysis)
// @feature Map And List Browsing (browse-map-and-list)
// Worker -> web cache invalidation (design.md D12): the worker POSTs data-cache tags to an
// internal route that requires REVALIDATE_SECRET as a bearer token (checked by Hono's middleware
// in the web app); the route calls revalidateTag for each.
import { z } from 'zod';

export const REVALIDATE_PATH = '/api/internal/revalidate';

/** The public list, or one City Note. */
const TAG = /^(city-notes|city-note-[0-9a-f-]{36})$/;
const bodySchema = z.object({ tags: z.array(z.string().regex(TAG)).min(1).max(20) });

/** The distinct tags of a request body, or null when it is not a list of known tags. */
export function parseRevalidateTags(body: unknown): string[] | null {
  const parsed = bodySchema.safeParse(body);
  return parsed.success ? [...new Set(parsed.data.tags)] : null;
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
