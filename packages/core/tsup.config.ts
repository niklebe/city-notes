// @feature Platform Infrastructure (platform-infrastructure)
import { defineConfig } from 'tsup';

// Self-contained commands (all deps inlined) for the images: the migrator, which both run at
// startup, and the operator's Owner account command, shipped with web.
export default defineConfig({
  entry: { migrate: 'src/db/migrate-cli.ts', owner: 'src/auth/owner-cli.ts' },
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  // One file per command: the images copy them individually.
  splitting: false,
  noExternal: [/.*/],
  external: ['pg-native'],
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});
