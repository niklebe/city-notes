// @feature Platform Infrastructure (platform-infrastructure)
import path from 'node:path';
import { withSerwist } from '@serwist/turbopack';
import type { NextConfig } from 'next';
import { nextHeaders } from './lib/cache-headers';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Trace from the monorepo root so packages/core is included in the standalone output.
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@city-notes/core'],
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return nextHeaders();
  },
};

export default withSerwist(nextConfig);
