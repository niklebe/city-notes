// @feature Platform Infrastructure (platform-infrastructure)
import { defineConfig } from 'tsup';

// A self-contained migrator (all deps inlined) that both Docker images run at startup.
export default defineConfig({
  entry: { migrate: 'src/db/migrate-cli.ts' },
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  noExternal: [/.*/],
  external: ['pg-native'],
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});
