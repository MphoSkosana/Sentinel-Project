import { type Locator, type Page } from '@playwright/test'

type SummaryLine = 'Items' | 'Delivery' | 'Promotion' | 'Total Price'

export class CheckoutPage {
  readonly payWithWalletButton: Locator
  readonly couponConfirmation: Locator
  readonly couponError: Locator
  readonly confirmation: Locator
  private readonly couponPanel: Locator

  constructor (private readonly page: Page) {
    this.payWithWalletButton = page.locator('app-payment').getByRole('button', { name: /^\s*Pay \d/ })
    this.couponPanel = page.locator('#collapseCouponElement')
    this.couponConfirmation = this.couponPanel.locator('.confirmation')
    this.couponError = this.couponPanel.locator('.error')
    this.confirmation = page.locator('app-order-completion')
  }

  async chooseSavedAddress () {
    const selection = this.page.locator('app-address-select')
    await selection.locator('td.mat-column-Name').first().click()
    await selection.getByRole('button', { name: 'Continue' }).click()
  }

  async chooseDelivery (name: string) {
    const selection = this.page.locator('app-delivery-method')
    await selection.getByText(name).click()
    await selection.locator('.nextButton').click()
  }

  async payWithSavedCard () {
    const payment = this.page.locator('app-payment')
    await payment.getByRole('radio').first().check()
    await payment.locator('.nextButton').click()
  }

  async payWithWallet () {
    await this.payWithWalletButton.click()
  }

  async redeemCoupon (code: string) {
    await this.couponPanel.locator('mat-expansion-panel-header').click()
    await this.couponPanel.locator('#coupon').fill(code)
    await this.couponPanel.locator('#applyCouponButton').click()
  }

  summaryAmount (line: SummaryLine) {
    return this.page.locator('app-order-summary tr')
      .filter({ has: this.page.getByText(line, { exact: true }) })
      .locator('.price')
  }

  async placeOrder () {
    await this.page.locator('app-order-summary #checkoutButton').click()
  }
}
