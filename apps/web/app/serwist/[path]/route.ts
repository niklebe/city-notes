// @feature City Note Capture (city-note-capture)
// Builds and serves the service worker (Serwist, Turbopack mode) at /serwist/sw.js.
import { createSerwistRoute } from '@serwist/turbopack';

// The Docker build has no .git, so the precache revision comes from the build (BUILD_REVISION)
// with a random fallback; it only versions the offline page.
const revision = process.env.BUILD_REVISION || crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    additionalPrecacheEntries: [{ url: '/~offline', revision }],
    swSrc: 'app/sw.ts',
    useNativeEsbuild: true,
  },
);
