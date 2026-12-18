import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {
  protected readonly path = '/search';
  readonly productNames: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    super(page);
    this.productNames = page.locator('article.product .name');
    this.noResults = page.getByText('No results found');
  }

  /** Uses the search box in the nav bar, as a customer would. */
  async search(term: string): Promise<void> {
    await this.page.getByLabel('Click to search').click();
    const box = this.page.locator('#searchQuery input');
    await box.fill(term);
    await box.press('Enter');
  }
}
