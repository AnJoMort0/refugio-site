import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  outputDir: './temp/playwright-results',
  fullyParallel: false,
  workers: process.env.CI ? 2 : 1,
  retries: 0,
  timeout: 45000,
  globalTimeout: 10 * 60 * 1000,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:3002', locale: 'pt-PT', reducedMotion: 'reduce', trace: 'retain-on-failure' },
  webServer: {
    command: 'node scripts/dev-server.mjs --built',
    env: { PORT: '3002' },
    url: 'http://127.0.0.1:3002',
    reuseExistingServer: !process.env.CI
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ]
});
