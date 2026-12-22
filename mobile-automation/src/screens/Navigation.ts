import { acceptNativeAlert, byId, textOf } from '../helpers/platform';

/**
 * The one component that differs by platform: Android uses a header (menu + cart badge),
 * iOS uses a bottom tab bar. Everything else in the page object layer is shared.
 */
class Navigation {
  async openMenu(): Promise<void> {
    await byId(driver.isAndroid ? 'open menu' : 'tab bar option menu').click();
  }

  async openCart(): Promise<void> {
    await byId(driver.isAndroid ? 'cart badge' : 'tab bar option cart').click();
  }

  /** Number shown on the cart badge (0 when the badge is empty). */
  async cartCount(): Promise<number> {
    if (driver.isAndroid) {
      const badgeText = byId('cart badge').$('android.widget.TextView');
      if (!(await badgeText.isExisting())) return 0;
      return Number(await badgeText.getText());
    }
    const label = await textOf(byId('tab bar option cart'));
    return Number(label.match(/\d+/)?.[0] ?? 0);
  }

  async waitForCartCount(expected: number): Promise<void> {
    await driver.waitUntil(async () => (await this.cartCount()) === expected, {
      timeoutMsg: `cart badge never showed ${expected}`,
    });
  }

  async openMenuItem(testId: string): Promise<void> {
    await this.openMenu();
    const item = byId(testId);
    await item.waitForDisplayed();
    await item.click();
  }

  async goToLogin(): Promise<void> {
    await this.openMenuItem('menu item log in');
  }

  async goToCatalog(): Promise<void> {
    await this.openMenuItem('menu item catalog');
  }

  /** Menu > Log Out > confirm in the native dialog. */
  async logOut(): Promise<void> {
    await this.openMenuItem('menu item log out');
    await acceptNativeAlert('Log Out');
  }
}

export default new Navigation();
