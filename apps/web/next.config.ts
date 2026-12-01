// @feature Platform Infrastructure (platform-infrastructure)
import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Trace from the monorepo root so packages/core is included in the standalone output.
  outputFileTracingRoot: path.join(import.meta.dirname, '../../'),
  transpilePackages: ['@ra/core'],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
