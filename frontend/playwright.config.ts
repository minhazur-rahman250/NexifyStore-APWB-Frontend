import { defineConfig, devices } from 'playwright/test';

/** Starts the real API (from a copy of the backend repository) with an empty database, and the built web app. */
export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 45_000,
  use: { baseURL: 'http://localhost:3071', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: 'pages.spec.ts' },
  ],
  webServer: [
    { command: 'node tests/start-api.mjs', url: 'http://localhost:7071/products', timeout: 60_000 },
    {
      command: 'npx next start -p 3071',
      url: 'http://localhost:3071',
      env: { API_URL: 'http://localhost:7071' },
    },
  ],
});
