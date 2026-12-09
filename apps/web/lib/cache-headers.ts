// @feature Owner Dashboard (owner-dashboard)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Map And List Browsing (browse-map-and-list)
// @feature Feedback Board (feedback-board)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Cache policy (design.md D12). Cloudflare caches what we mark public; anything for the Owner,
// anything that writes, and anything that sets a cookie must say private, no-store. Loaded by
// next.config and the service worker, so it is given the Site Languages rather than reading them.
export const CACHE_PUBLIC = 'public, s-maxage=60, stale-while-revalidate=300';
export const CACHE_PRIVATE = 'private, no-store';
export const CACHE_IMMUTABLE = 'public, max-age=31536000, immutable';

/** An Owner page, with or without a locale. The service worker keeps these off its caches. */
export const ownerPagePath = (languages: readonly string[]) =>
  new RegExp(`^/(?:(?:${languages.join('|')})/)?owner(?:/|$)`);

/** The installed app's start address: its redirect depends on the session, so it is private. */
export const startPath = (languages: readonly string[]) =>
  new RegExp(`^/(?:(?:${languages.join('|')})/)?start/?$`);

export type CacheRule = {
  source: string;
  value: string;
  kind: 'private' | 'public' | 'immutable';
  /**
   * Set by the route handler only, never through next.config: config headers override the
   * handler's, which would make a 404 for a not-yet-generated variant immutable too.
   */
  routeOnly?: true;
};

/**
 * Route groups and their policy, applied through next.config `headers()`. Order matters only for
 * readability: private groups never overlap public ones. Route handlers also set the same value
 * explicitly via the helpers below, so the policy holds even if a rule is missed.
 */
export function cacheRules(languages: readonly string[]): CacheRule[] {
  const locale = `/:locale(${languages.join('|')})`;
  return [
    // The root redirects by Accept-Language/cookie to /el or /en, so it must never be shared.
    { source: '/', value: CACHE_PRIVATE, kind: 'private' },
    // The installed app's start address redirects by session
    { source: '/start', value: CACHE_PRIVATE, kind: 'private' },
    { source: `${locale}/start`, value: CACHE_PRIVATE, kind: 'private' },
    // Owner-only pages and APIs
    { source: '/owner', value: CACHE_PRIVATE, kind: 'private' },
    { source: '/owner/:path*', value: CACHE_PRIVATE, kind: 'private' },
    { source: `${locale}/owner`, value: CACHE_PRIVATE, kind: 'private' },
    { source: `${locale}/owner/:path*`, value: CACHE_PRIVATE, kind: 'private' },
    { source: '/api/owner/:path*', value: CACHE_PRIVATE, kind: 'private' },
    // Sign-in and sessions (Better Auth)
    { source: '/api/auth/:path*', value: CACHE_PRIVATE, kind: 'private' },
    // Writes
    { source: '/api/upload', value: CACHE_PRIVATE, kind: 'private' },
    { source: '/api/feedback/:path*', value: CACHE_PRIVATE, kind: 'private' },
    // Internal (worker -> web)
    { source: '/api/internal/:path*', value: CACHE_PRIVATE, kind: 'private' },
    { source: '/api/health', value: CACHE_PRIVATE, kind: 'private' },
    // Public reads
    { source: '/api/map', value: CACHE_PUBLIC, kind: 'public' },
    { source: '/api/notes', value: CACHE_PUBLIC, kind: 'public' },
    { source: '/api/notes/:path*', value: CACHE_PUBLIC, kind: 'public' },
    { source: locale, value: CACHE_PUBLIC, kind: 'public' },
    // Everything else under a locale. It excludes `owner` and `start` themselves rather than
    // relying on a later private rule winning, so reordering the rules cannot publish them.
    {
      source: `${locale}/:section((?!(?:owner|start)(?:/|$))[^/]+)/:path*`,
      value: CACHE_PUBLIC,
      kind: 'public',
    },
    // Image variants (content never changes for a given URL)
    { source: '/img/:path*', value: CACHE_IMMUTABLE, kind: 'immutable', routeOnly: true },
  ];
}

export function nextHeaders(languages: readonly string[]) {
  return cacheRules(languages)
    .filter((r) => !r.routeOnly)
    .map((r) => ({
      source: r.source,
      headers: [{ key: 'Cache-Control', value: r.value }],
    }));
}

export function privateNoStore(headers: HeadersInit = {}): Headers {
  const h = new Headers(headers);
  h.set('Cache-Control', CACHE_PRIVATE);
  return h;
}

export function publicShortLived(headers: HeadersInit = {}): Headers {
  const h = new Headers(headers);
  h.set('Cache-Control', CACHE_PUBLIC);
  return h;
}

export function immutable(headers: HeadersInit = {}): Headers {
  const h = new Headers(headers);
  h.set('Cache-Control', CACHE_IMMUTABLE);
  return h;
}
