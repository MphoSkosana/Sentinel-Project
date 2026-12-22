import { APP_ID } from '../../config/env';

/** Accessibility id: Android content-desc (RN accessibilityLabel) and iOS accessibilityIdentifier (RN testID). */
export const byId = (id: string) => $(`~${id}`);
export const allById = (id: string) => $$(`~${id}`);

/** Visible text, matched exactly. The only place where Android and iOS locators differ. */
export const byText = (text: string) =>
  driver.isAndroid
    ? $(`android=new UiSelector().text(${JSON.stringify(text)})`)
    : $(`-ios predicate string:label == ${JSON.stringify(text)}`);

/** Visible text, matched on a fragment (for multi-line labels). */
export const byTextContaining = (fragment: string) =>
  driver.isAndroid
    ? $(`android=new UiSelector().textContains(${JSON.stringify(fragment)})`)
    : $(`-ios predicate string:label CONTAINS ${JSON.stringify(fragment)}`);

/** Is the app still alive and in the foreground? (4 = running in foreground) */
export async function appIsInForeground(): Promise<boolean> {
  const state = driver.isAndroid
    ? await driver.execute('mobile: queryAppState', { appId: APP_ID })
    : await driver.execute('mobile: queryAppState', { bundleId: APP_ID });
  return state === 4;
}

/** Reads the text of an element on both platforms. */
export async function textOf(el: ChainablePromiseElement | WebdriverIO.Element): Promise<string> {
  const e = (await el) as WebdriverIO.Element;
  if (driver.isAndroid) return e.getText();
  return (await e.getAttribute('label')) ?? '';
}

/** Clean app data and start fresh, so every test is independent (no shared login or cart). */
export async function resetApp(): Promise<void> {
  if (driver.isAndroid) {
    await driver.execute('mobile: clearApp', { appId: APP_ID });
    await driver.execute('mobile: activateApp', { appId: APP_ID });
  } else {
    await driver.execute('mobile: terminateApp', { bundleId: APP_ID });
    await driver.execute('mobile: clearApp', { bundleId: APP_ID });
    await driver.execute('mobile: launchApp', { bundleId: APP_ID });
  }
}

/**
 * Open a deep link (mydemoapprn://...). This is the mobile equivalent of "set up through the API":
 * it puts the app straight into the state a test needs instead of tapping through screens.
 */
export async function openDeepLink(path: string): Promise<void> {
  const url = `mydemoapprn://${path}`;
  if (driver.isAndroid) {
    await driver.execute('mobile: deepLink', { url, package: APP_ID });
  } else {
    await driver.execute('mobile: deepLink', { url, bundleId: APP_ID });
  }
}

/** Accept the native confirmation dialog (Android AlertDialog / iOS UIAlertController). */
export async function acceptNativeAlert(buttonText: string): Promise<void> {
  const button = driver.isAndroid
    ? $('android=new UiSelector().resourceId("android:id/button1")')
    : $(`~${buttonText}`);
  await button.waitForDisplayed();
  await button.click();
}

export async function nativeAlertMessage(): Promise<string> {
  if (driver.isAndroid) {
    const msg = $('android=new UiSelector().resourceId("android:id/message")');
    const title = $('android=new UiSelector().resourceId("android:id/alertTitle")');
    await title.waitForExist({ timeout: 10_000 }).catch(() => undefined);
    if (await msg.isExisting()) return msg.getText();
    return title.getText();
  }
  await driver.waitUntil(async () => (await driver.getAlertText().catch(() => null)) !== null);
  return driver.getAlertText();
}
