// @feature Platform Infrastructure (platform-infrastructure)
import { defineConfig } from 'tsup';

// Bundle the worker and the workspace core into dist/; npm dependencies stay external.
export default defineConfig({
  entry: ['src/main.ts'],
  format: ['esm'],
  target: 'node22',
  platform: 'node',
  clean: true,
  noExternal: [/^@ra\//],
});
