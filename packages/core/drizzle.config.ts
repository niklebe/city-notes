// @feature Platform Infrastructure (platform-infrastructure)
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/db/schema.ts', './src/db/auth-schema.ts'],
  out: './drizzle',
  // Leave PostGIS's own tables out of introspection and diffs.
  extensionsFilters: ['postgis'],
});
