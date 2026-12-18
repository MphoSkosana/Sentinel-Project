import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SavedAddressesPage extends BasePage {
  protected readonly path = '/address/saved';
  readonly rows: Locator;
  readonly addNewAddressButton: Locator;
  readonly loginRequiredMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('table.address-table tr[mat-row]');
    this.addNewAddressButton = page.locator('.btn-new-address');
    this.loginRequiredMessage = page.getByText('Please login to view this page.');
  }
}
