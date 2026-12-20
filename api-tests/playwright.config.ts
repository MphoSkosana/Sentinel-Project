import { defineConfig } from '@playwright/test';
import { env } from './src/config/env';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: Number(process.env.RETRIES ?? 0),
  workers: isCI ? 2 : undefined,
  timeout: 15_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'reports/api-junit.xml', embedAnnotationsAsProperties: true }],
    ['json', { outputFile: 'reports/api-results.json' }],
  ],
  use: {
    baseURL: env.baseUrl,
    extraHTTPHeaders: { Accept: 'application/json' },
  },
  projects: [{ name: 'api' }],
});
