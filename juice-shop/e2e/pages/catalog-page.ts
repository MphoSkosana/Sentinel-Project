import { type Locator, type Page } from '@playwright/test'

export class CatalogPage {
  readonly productNames: Locator
  readonly noResults: Locator
  readonly productDialog: Locator
  readonly reviews: Locator

  constructor (private readonly page: Page) {
    this.productNames = page.locator('app-product .name')
    this.noResults = page.getByText('No results found')
    this.productDialog = page.getByRole('dialog')
    this.reviews = this.productDialog.locator('.review-message')
  }

  async open (searchTerm = '') {
    await this.page.goto(`/#/search?q=${encodeURIComponent(searchTerm)}`)
  }

  async addToBasket (productName: string) {
    await this.product(productName).getByRole('button', { name: 'Add to Basket' }).click()
  }

  async openDetails (productName: string) {
    await this.product(productName).locator('.name').click()
  }

  async writeReview (text: string) {
    await this.productDialog.getByRole('textbox', { name: 'Text field to review a product' }).fill(text)
    await this.productDialog.getByRole('button', { name: 'Send the review' }).click()
  }

  async showReviews () {
    await this.productDialog.locator('mat-expansion-panel-header').click()
  }

  private product (name: string) {
    return this.page.locator('app-product').filter({ hasText: name })
  }
}
