// @feature City Note Capture (city-note-capture)
// @feature City Note Analysis (city-note-analysis)
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// The e2e server runs with the documented dev defaults from .env.example.
const envExample = Object.fromEntries(
  readFileSync(path.resolve(import.meta.dirname, '../../.env.example'), 'utf8')
    .split('\n')
    .map((l) => l.replace(/\s+#.*$/, '').trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
);

const PORT = 3400;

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
    url: `http://localhost:${PORT}/owner/sign-in`,
    reuseExistingServer: false,
    env: { ...envExample, NODE_ENV: 'production' },
  },
});

export { envExample };
