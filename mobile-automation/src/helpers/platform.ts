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

/** Scrolls the current screen until the exact text is on screen (what a user would do). */
export async function scrollToText(text: string): Promise<void> {
  if (driver.isAndroid) {
    // Finding a UiScrollable selector performs the scroll; not finding it is not an error here.
    await $(
      `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text(${JSON.stringify(text)}))`,
    )
      .isExisting()
      .catch(() => false);
  } else {
    await driver.execute('mobile: scroll', { direction: 'down', predicateString: `label == ${JSON.stringify(text)}` }).catch(() => undefined);
  }
}

/** Reads the text of an element on both platforms. */
export async function textOf(el: ChainablePromiseElement | WebdriverIO.Element): Promise<string> {
  const e = (await el) as WebdriverIO.Element;
  if (!driver.isAndroid) return (await e.getAttribute('label')) ?? '';
  const own = await e.getText();
  if (own) return own;
  // RN wraps many labels in an accessible <View>: the text lives in a child TextView.
  const child = e.$('android.widget.TextView');
  return (await child.isExisting()) ? child.getText() : '';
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
    await driver.waitUntil(async () => (await msg.isExisting()) || (await title.isExisting()), {
      timeoutMsg: 'no native alert appeared',
    });
    // Alert.alert('text') with no message puts the text in the title.
    const message = (await msg.isExisting()) ? await msg.getText() : '';
    return message || ((await title.isExisting()) ? title.getText() : '');
  }
  await driver.waitUntil(async () => (await driver.getAlertText().catch(() => null)) !== null);
  return driver.getAlertText();
}
