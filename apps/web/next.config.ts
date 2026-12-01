// @feature Platform Infrastructure (platform-infrastructure)
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@ra/core'],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
