import { type Locator, type Page } from '@playwright/test'

export class BasketPage {
  readonly items: Locator
  readonly total: Locator
  readonly checkoutButton: Locator

  constructor (private readonly page: Page) {
    const basket = page.locator('app-basket')
    this.items = basket.locator('mat-row')
    this.total = basket.locator('#price')
    this.checkoutButton = basket.locator('#checkoutButton')
  }

  async open () {
    await this.page.goto('/#/basket')
  }

  item (productName: string) {
    return this.items.filter({ hasText: productName })
  }

  quantity (productName: string) {
    return this.item(productName).locator('.mat-column-quantity > span')
  }

  async increaseQuantity (productName: string) {
    await this.item(productName).locator('.mat-column-quantity button').last().click()
  }

  async remove (productName: string) {
    await this.item(productName).locator('.mat-column-remove button').click()
  }

  async checkOut () {
    await this.checkoutButton.click()
  }
}
