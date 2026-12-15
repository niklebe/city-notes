// @feature Design Review (public-visual-design)
// @feature Platform Infrastructure (platform-infrastructure)
// The design review capture (.claude/skills/design-propose): the e2e server, port and Owner
// sign-in, but its own folder of *.capture.ts files. These render screens and write evidence to
// design-review/<date>/; they assert nothing and are not tests, so the test budget (which lists
// only playwright.config.ts) does not count them. Never add an assertion here.
import { defineConfig } from '@playwright/test';
import base from './playwright.config';

export default defineConfig({
  ...base,
  testDir: './review',
  testMatch: '*.capture.ts',
  globalSetup: './review/global-setup.ts',
  globalTeardown: './review/global-teardown.ts',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  // Each screen is shot at every width, theme and Site Language.
  timeout: 15 * 60_000,
  reporter: [['list']],
  use: { ...base.use, trace: 'off' },
  // Viewport, theme and touch are set per shot (review/shoot.ts).
  projects: [{ name: 'review', use: { browserName: 'chromium' } }],
});
