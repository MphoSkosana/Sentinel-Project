import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';

const envName = process.env.TEST_ENV ?? (process.env.CI ? 'ci' : 'local');
const root = path.resolve(__dirname, '..');
for (const file of [`env/${envName}.local.env`, `env/${envName}.env`]) {
  const full = path.join(root, file);
  if (fs.existsSync(full)) dotenv.config({ path: full });
}

// Appium finds the drivers installed by scripts/install-drivers.mjs here.
process.env.APPIUM_HOME ??= path.join(root, '.appium');

export const APP_ID = 'com.saucelabs.mydemoapp.rn';
export const APP_ACTIVITY = '.MainActivity';
export const ENV = {
  name: envName,
  appsDir: path.join(root, 'apps'),
  reportsDir: path.join(root, 'reports'),
  androidApp: process.env.ANDROID_APP ?? path.join(root, 'apps', 'android.apk'),
  iosApp: process.env.IOS_APP ?? path.join(root, 'apps', 'ios-simulator.app'),
  androidDeviceName: process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
  androidPlatformVersion: process.env.ANDROID_PLATFORM_VERSION || undefined,
  iosDeviceName: process.env.IOS_DEVICE_NAME || 'iPhone 15',
  iosPlatformVersion: process.env.IOS_PLATFORM_VERSION || undefined,
};
