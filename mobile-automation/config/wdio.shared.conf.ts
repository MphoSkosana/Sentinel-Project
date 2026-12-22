import fs from 'node:fs';
import path from 'node:path';
import { ENV } from './env';

/** Settings shared by the Android and iOS runs. Platform files only add capabilities. */
export const sharedConfig: Omit<WebdriverIO.Config, 'capabilities'> = {
  runner: 'local',
  specs: ['../test/specs/**/*.spec.ts'],
  maxInstances: 1, // one emulator / simulator per run
  logLevel: 'warn',
  bail: 0,
  waitforTimeout: 15_000, // explicit waits only; never sleep
  connectionRetryTimeout: 180_000,
  connectionRetryCount: 1,
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 180_000 },
  services: [
    [
      'appium',
      {
        args: { relaxedSecurity: true, log: path.join(ENV.reportsDir, 'appium.log') },
      },
    ],
  ],
  reporters: [
    'spec',
    [
      'junit',
      {
        outputDir: path.join(ENV.reportsDir, 'junit'),
        outputFileFormat: (o: { cid: string }) => `mobile-${o.cid}.xml`,
      },
    ],
  ],

  onPrepare() {
    fs.mkdirSync(path.join(ENV.reportsDir, 'screenshots'), { recursive: true });
  },

  /** Screenshot + page source on every failure (the mobile equivalent of a trace). */
  async afterTest(test, _context, { passed }) {
    if (passed) return;
    const name = `${test.parent} - ${test.title}`.replace(/[^\w.-]+/g, '_').slice(0, 120);
    const dir = path.join(ENV.reportsDir, 'screenshots');
    await browser.saveScreenshot(path.join(dir, `${name}.png`));
    const source = await browser.getPageSource();
    fs.writeFileSync(path.join(dir, `${name}.xml`), source);
    // Compact "what was on screen" list in the log, so a failure can be read without downloading artifacts.
    const seen = [...source.matchAll(/(?:content-desc|text|name|label)="([^"]+)"/g)].map((m) => m[1]);
    const activity = driver.isAndroid ? await driver.getCurrentActivity().catch(() => '?') : '';
    console.log(`[on screen at failure] ${activity} :: ${[...new Set(seen)].slice(0, 80).join(' | ')}`);
    if (driver.isAndroid) {
      // If the app crashed, the Android crash buffer holds the stack trace: keep it as defect evidence.
      const crash = (await driver
        .execute('mobile: shell', { command: 'logcat', args: ['-b', 'crash', '-d', '-t', '40'] })
        .catch(() => '')) as string;
      if (crash.trim()) {
        fs.writeFileSync(path.join(dir, `${name}.crash.txt`), crash);
        console.log(`[crash log at failure]\n${crash.split('\n').slice(0, 25).join('\n')}`);
      }
      await driver.execute('mobile: shell', { command: 'logcat', args: ['-b', 'crash', '-c'] }).catch(() => undefined);
    }
  },
};
