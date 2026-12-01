// @feature Platform Infrastructure (platform-infrastructure)
import { defineConfig } from 'vitest/config';

// Two projects: fast unit tests (default `pnpm test`) and integration tests that
// need Docker (Postgres/Redis/MinIO test containers), run with `pnpm test:integration`.
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: [
            '{apps,packages}/*/src/**/*.test.{ts,tsx}',
            'apps/web/{app,lib}/**/*.test.{ts,tsx}',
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
