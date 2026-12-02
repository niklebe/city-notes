// @feature Platform Infrastructure (platform-infrastructure)
// @feature City Note Analysis (city-note-analysis)
import { readFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

// Bundle the worker and the workspace core into dist/. npm dependencies stay external: the
// worker's own, and the core's (sharp ships a native binary and cannot be bundled). The core's
// dependencies are also listed in the worker's package.json so `pnpm deploy` installs them.
const core = JSON.parse(readFileSync('../../packages/core/package.json', 'utf8')) as {
  dependencies: Record<string, string>;
};

export default defineConfig({
  entry: ['src/main.ts'],
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  noExternal: [/^@city-notes\//],
  external: Object.keys(core.dependencies),
});
