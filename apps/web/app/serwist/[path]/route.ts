// @feature City Note Capture (city-note-capture)
// @feature City Configuration (city-configuration)
// Builds and serves the service worker (Serwist, Turbopack mode) at /serwist/sw.js.
import { createSerwistRoute } from '@serwist/turbopack';
import { city } from '@/lib/city';

// The Docker build has no .git, so the precache revision comes from the build (BUILD_REVISION)
// with a random fallback; it only versions the offline page.
const revision = process.env.BUILD_REVISION || crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    additionalPrecacheEntries: [{ url: '/~offline', revision }],
    swSrc: 'app/sw.ts',
    useNativeEsbuild: true,
    esbuildOptions: { define: { __SITE_LANGUAGES__: JSON.stringify(city.languages) } },
  },
);
