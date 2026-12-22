import { sharedConfig } from './wdio.shared.conf';
import { APP_ID, ENV } from './env';

// Needs macOS + Xcode and the XCUITest driver: `npx appium driver install xcuitest`.
export const config: WebdriverIO.Config = {
  ...sharedConfig,
  capabilities: [
    {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': ENV.iosDeviceName,
      ...(ENV.iosPlatformVersion ? { 'appium:platformVersion': ENV.iosPlatformVersion } : {}),
      'appium:app': ENV.iosApp,
      'appium:bundleId': APP_ID,
      'appium:autoAcceptAlerts': false,
      'appium:newCommandTimeout': 240,
      'appium:wdaLaunchTimeout': 180_000,
    },
  ],
};
