// @feature Map And List Browsing (browse-map-and-list)
// @feature Platform Infrastructure (platform-infrastructure)
// `/img/{id}/{w}.webp` (ADR 0007): the only public way to a photo. Only the three WebP variant
// keys can be reached; originals and the analysis JPEG have no route. A given URL's content
// never changes, so it is cached immutably (Cloudflare serves every later request).
import { Readable } from 'node:stream';
import { isVariantWidth, variantKey, type Storage } from '@city-notes/core/storage';
import { CACHE_IMMUTABLE } from './cache-headers';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The variant key for a request, or null for anything that is not exactly `{id}/{w}.webp`. */
export function variantKeyFor(id: string, file: string): string | null {
  const m = /^(\d{3,4})\.webp$/.exec(file);
  if (!UUID.test(id) || !m) return null;
  const w = Number(m[1]);
  return isVariantWidth(w) ? variantKey(id, w) : null;
}

const notFound = () =>
  new Response('Not found', {
    status: 404,
    // Short public cache: a variant may appear later (ingest still running).
    headers: { 'Cache-Control': 'public, max-age=60', 'Content-Type': 'text/plain' },
  });

export async function serveVariant(
  storage: Pick<Storage, 'get'>,
  id: string,
  file: string,
): Promise<Response> {
  const key = variantKeyFor(id, file);
  if (!key) return notFound();
  const obj = await storage.get(key);
  if (!obj) return notFound();
  return new Response(Readable.toWeb(obj.body) as ReadableStream, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': CACHE_IMMUTABLE,
      'X-Content-Type-Options': 'nosniff',
      ...(obj.contentLength ? { 'Content-Length': String(obj.contentLength) } : {}),
    },
  });
}
