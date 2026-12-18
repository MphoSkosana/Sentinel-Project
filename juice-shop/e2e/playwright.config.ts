import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'
import { environment, repositoryRoot } from './config/environment'

const { timeouts } = environment

const bddTestDir = defineBddConfig({
  features: 'features/*.feature',
  steps: ['steps/*.ts', 'fixtures/test.ts']
})

const browsers = {
  chromium: { ...devices['Desktop Chrome'], channel: process.env.CHROMIUM_CHANNEL || undefined },
  firefox: { ...devices['Desktop Firefox'], channel: process.env.FIREFOX_CHANNEL || undefined },
  webkit: devices['Desktop Safari']
}

export default defineConfig({
  testDir: 'specs',
  outputDir: 'reports/artifacts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: environment.workers,
  retries: environment.retries,
  timeout: timeouts.test,
  expect: { timeout: timeouts.expect },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit.xml', embedAnnotationsAsProperties: true }],
    ...(process.env.CI ? [['github'] as ['github']] : [])
  ],
  use: {
    baseURL: environment.baseURL,
    actionTimeout: timeouts.action,
    navigationTimeout: timeouts.navigation,
    locale: 'en-US',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: Object.entries(browsers).flatMap(([name, device]) => [
    { name, use: device },
    { name: `${name}-bdd`, testDir: bddTestDir, use: device }
  ]),
  webServer: environment.startsShop
    ? {
        command: 'node build/app',
        cwd: path.resolve(repositoryRoot),
        url: `${environment.baseURL}/rest/admin/application-version`,
        reuseExistingServer: environment.reusesRunningShop,
        timeout: timeouts.startup,
        env: {
          PORT: new URL(environment.baseURL).port,
          // Parallel tests share one shop, and its "challenge solved" banners appear in every open browser.
          NODE_CONFIG: JSON.stringify({ challenges: { showSolvedNotifications: false } })
        }
      }
    : undefined
})
