import { Locator, Page } from '@playwright/test';

/** Shared behaviour for every page object: navigation, header/nav bar, snack bar. */
export abstract class BasePage {
  protected abstract readonly path: string;
  readonly snackBar: Locator;
  readonly accountMenuButton: Locator;
  readonly basketButton: Locator;

  constructor(readonly page: Page) {
    this.snackBar = page.locator('simple-snack-bar, .mat-mdc-snack-bar-label').first();
    this.accountMenuButton = page.locator('#navbarAccount');
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
  }

  async open(): Promise<void> {
    await this.page.goto(`/#${this.path}`);
  }

  async openAccountMenu(): Promise<void> {
    await this.accountMenuButton.click();
  }

  /** Account menu entry that shows the logged-in user's email. */
  accountMenuUser(): Locator {
    return this.page.getByRole('menuitem', { name: 'Go to user profile' });
  }

  async logout(): Promise<void> {
    await this.openAccountMenu();
    await this.page.locator('#navbarLogoutButton').click();
  }
}
