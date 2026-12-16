// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
// Takes a withdrawn photo off Cloudflare's edge (ADR 0033). Image URLs are immutable and carry a
// `?v=` version, so every version ever requested stays cached until purged. One prefix purge of
// `{host}/img/{id}/` covers every width and version (docs/vendor/cloudflare/api-cache-purge-notes.md).
// Runs after the response (`after`), retries a few times, and never fails the Owner's action.
import 'server-only';
import { after } from 'next/server';
import { serverEnv } from './env';

const ATTEMPTS = 3;
const API = 'https://api.cloudflare.com/client/v4';
let warnedUnconfigured = false;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The prefix to purge for a City Note's images: host and path, no scheme (Cloudflare's format). */
export function imagePrefix(siteUrl: string, id: string): string {
  return `${new URL(siteUrl).host}/img/${id}/`;
}

async function purgeNow(id: string): Promise<void> {
  const env = serverEnv();
  if (!env.CLOUDFLARE_ZONE_ID || !env.CLOUDFLARE_PURGE_TOKEN) {
    if (!warnedUnconfigured) {
      console.warn(
        'cdn-purge: CLOUDFLARE_ZONE_ID / CLOUDFLARE_PURGE_TOKEN not set; edge copies of withdrawn photos are not purged',
      );
      warnedUnconfigured = true;
    }
    return;
  }
  const prefix = imagePrefix(env.SITE_URL, id);
  let last = '';
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const res = await fetch(`${API}/zones/${env.CLOUDFLARE_ZONE_ID}/purge_cache`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CLOUDFLARE_PURGE_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: [prefix] }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = (await res.json().catch(() => null)) as {
        success?: boolean;
        errors?: { message?: string }[];
      } | null;
      if (res.ok && body?.success) return;
      last = `HTTP ${res.status}: ${body?.errors?.map((e) => e.message).join('; ') ?? 'no body'}`;
    } catch (err) {
      last = (err as Error).message;
    }
    if (attempt < ATTEMPTS) await sleep(1000 * 2 ** (attempt - 1));
  }
  console.warn(`cdn-purge: purging ${prefix} failed after ${ATTEMPTS} attempts: ${last}`);
}

/** Purge a City Note's image URLs from the edge once the current response is sent. */
export function purgeNoteImages(id: string): void {
  after(() => purgeNow(id));
}
