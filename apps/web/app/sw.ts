/// <reference lib="esnext" />
/// <reference lib="webworker" />
// @feature Owner Dashboard (owner-dashboard)
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Service worker. Deliberately conservative: it precaches the build and the offline page, caches
// static assets, and never caches Owner pages, APIs or image variants (those must stay fresh and
// private). The capture outbox lives in IndexedDB and does not depend on this worker.
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { CacheFirst, ExpirationPlugin, NetworkOnly, Serwist, StaleWhileRevalidate } from 'serwist';
import { ownerPagePath, startPath } from '../lib/cache-headers';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;
/** The city's Site Languages, defined by the build (app/serwist). */
declare const __SITE_LANGUAGES__: string[];

const OWNER_PAGE_PATH = ownerPagePath(__SITE_LANGUAGES__);
const START_PATH = startPath(__SITE_LANGUAGES__);

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: ({ url, sameOrigin }) =>
        sameOrigin &&
        (url.pathname.startsWith('/api/') ||
          OWNER_PAGE_PATH.test(url.pathname) ||
          START_PATH.test(url.pathname) ||
          url.pathname.startsWith('/img/')),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/_next/static/'),
      handler: new CacheFirst({
        cacheName: 'next-static',
        plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 24 * 3600 })],
      }),
    },
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin && ['image', 'font', 'style'].includes(request.destination),
      handler: new StaleWhileRevalidate({
        cacheName: 'static-assets',
        plugins: [new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 7 * 24 * 3600 })],
      }),
    },
  ],
  fallbacks: {
    entries: [{ url: '/~offline', matcher: ({ request }) => request.destination === 'document' }],
  },
});

serwist.addEventListeners();
