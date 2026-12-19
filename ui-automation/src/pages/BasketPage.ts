import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class BasketPage extends BasePage {
  protected readonly path = '/basket';
  readonly rows: Locator;
  readonly total: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.getByRole('row');
    this.total = page.locator('#price');
    this.checkoutButton = page.locator('#checkoutButton');
  }

  row(productName: string): Locator {
    return this.rows.filter({ hasText: productName });
  }

  quantity(productName: string): Locator {
    return this.row(productName).locator('.mat-column-quantity span.cell-initial-font');
  }

  async increase(productName: string): Promise<void> {
    await this.row(productName).locator('.mat-column-quantity').getByRole('button').last().click();
  }

  async remove(productName: string): Promise<void> {
    await this.row(productName).getByRole('button').last().click();
  }
}
