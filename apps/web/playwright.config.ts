// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
// @feature Platform Infrastructure (platform-infrastructure)
// @feature Owner Interface Language (owner-interface-language)
// @feature Design Review (public-visual-design)
import path from 'node:path';
import { readHostEnv } from '@city-notes/core/testing/env-file';
import { defineConfig, devices } from '@playwright/test';

// The e2e server runs on the host with the documented dev defaults from .env.example, against
// the compose stack's published ports.
const envExample = readHostEnv(path.resolve(import.meta.dirname, '../../.env.example'));
// A Redis database of their own: the stack's worker must not take the jobs the tests drive.
envExample.REDIS_URL = `${envExample.REDIS_URL}/1`;

const PORT = 3400;
// Sign-in is accepted from this origin only.
envExample.SITE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  timeout: 30_000,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'mobile-chrome', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: `pnpm next start -p ${PORT}`,
    url: `http://localhost:${PORT}/en/owner/sign-in`,
    reuseExistingServer: false,
    env: { ...envExample, NODE_ENV: 'production' },
  },
});

export { envExample };
