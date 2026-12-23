import { sharedConfig } from './wdio.shared.conf';
import { APP_ACTIVITY, APP_ID, ENV } from './env';

export const config: WebdriverIO.Config = {
  ...sharedConfig,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': ENV.androidDeviceName,
      ...(ENV.androidPlatformVersion ? { 'appium:platformVersion': ENV.androidPlatformVersion } : {}),
      'appium:app': ENV.androidApp,
      'appium:appPackage': APP_ID,
      'appium:appActivity': APP_ACTIVITY,
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      // CI emulators are slow to install the UiAutomator2 server the first time.
      'appium:uiautomator2ServerInstallTimeout': 120_000,
      'appium:uiautomator2ServerLaunchTimeout': 120_000,
      'appium:adbExecTimeout': 120_000,
      'appium:androidInstallTimeout': 180_000,
    },
  ],
};
