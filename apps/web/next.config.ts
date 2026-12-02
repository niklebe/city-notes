// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
import path from 'node:path';
import { withSerwist } from '@serwist/turbopack';
import type { NextConfig } from 'next';
// Relative: the config is loaded without the workspace's package resolution.
import { resolveCity } from '../../packages/core/src/city';
import { nextHeaders } from './lib/cache-headers';

/** The city this build serves; it fails here when CITY names none. */
const city = resolveCity(process.env.CITY);

const nextConfig: NextConfig = {
  env: { BUILT_CITY: city.id },
  output: 'standalone',
  // Trace from the monorepo root so packages/core is included in the standalone output.
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@city-notes/core'],
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return nextHeaders(city.languages);
  },
};

export default withSerwist(nextConfig);
