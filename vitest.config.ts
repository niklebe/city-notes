// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Configuration (city-configuration)
import path from 'node:path';
import { defineConfig } from 'vitest/config';

// Two projects: fast unit tests (default `pnpm test`) and integration tests that
// need Docker (Postgres/Redis/MinIO test containers), run with `pnpm test:integration`.
export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'apps/web') } },
  test: {
    // The shipped city; unit tests of other cities pass a fixture City in.
    env: { CITY: 'athens', BUILT_CITY: 'athens' },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: [
            '{apps,packages}/*/src/**/*.test.{ts,tsx}',
            'apps/web/{app,lib,components}/**/*.test.{ts,tsx}',
          ],
          exclude: ['**/*.int.test.*', '**/node_modules/**'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['{apps,packages}/*/{src,app,lib}/**/*.int.test.{ts,tsx}'],
          exclude: ['**/node_modules/**'],
          testTimeout: 120_000,
          hookTimeout: 180_000,
          fileParallelism: false,
        },
      },
    ],
  },
});
