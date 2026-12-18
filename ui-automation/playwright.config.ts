import { defineConfig, devices, Project } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { env } from './src/config/env';

const isCI = !!process.env.CI;

const bddTestDir = defineBddConfig({
  features: 'features/*.feature',
  steps: ['features/steps/*.ts'],
});

/**
 * WebKit runs in CI (Linux) and on macOS/Linux machines. On Windows 11 with
 * Smart App Control on, Playwright's unsigned WebKit DLLs are blocked
 * (error 0xc0e90002), so it is skipped locally there unless RUN_WEBKIT=true.
 * See docs/ADR-001-ui-framework.md.
 */
const runWebkit = isCI || process.platform !== 'win32' || process.env.RUN_WEBKIT === 'true';

const browsers = [
  { name: 'chromium', use: devices['Desktop Chrome'] },
  { name: 'firefox', use: devices['Desktop Firefox'] },
  ...(runWebkit ? [{ name: 'webkit', use: devices['Desktop Safari'] }] : []),
];

const projects: Project[] = browsers.flatMap(({ name, use }) => [
  { name, testDir: './tests', use },
  { name: `${name}-bdd`, testDir: bddTestDir, use },
]);

export default defineConfig({
  fullyParallel: true,
  workers: process.env.WORKERS ? Number(process.env.WORKERS) : isCI ? 2 : undefined,
  forbidOnly: isCI,
  // Retries stay off by default so flakiness is visible; set RETRIES to measure it.
  retries: Number(process.env.RETRIES ?? 0),
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    // Annotations such as { type: 'test_key', description: 'SEN-12' } become JUnit properties, which Xray uses to link results to Test issues.
    ['junit', { outputFile: 'reports/junit.xml', embedAnnotationsAsProperties: true }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  use: {
    baseURL: env.baseUrl,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects,
});
