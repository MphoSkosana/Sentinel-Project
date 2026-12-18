import { type Locator, type Page } from '@playwright/test'
import { type NewAddress } from '../data/customer'

export class AccountPage {
  readonly passwordConfirmation: Locator
  readonly passwordError: Locator
  readonly savedAddresses: Locator
  readonly orders: Locator
  readonly walletBalance: Locator
  readonly accessDenied: Locator

  constructor (private readonly page: Page) {
    const changePassword = page.locator('app-change-password')
    this.passwordConfirmation = changePassword.getByRole('status')
    this.passwordError = changePassword.getByRole('alert')
    this.savedAddresses = page.locator('app-address')
    this.orders = page.locator('app-order-history')
    this.walletBalance = page.locator('app-wallet .confirmation')
    this.accessDenied = page.locator('app-error-page')
  }

  async openSavedAddresses () {
    await this.page.goto('/#/address/saved')
  }

  async openOrderHistory () {
    await this.page.goto('/#/order-history')
  }

  async openWallet () {
    await this.page.goto('/#/wallet')
  }

  async changePassword (current: string, replacement: string) {
    await this.page.goto('/#/privacy-security/change-password')
    await this.page.locator('#currentPassword').fill(current)
    await this.page.locator('#newPassword').fill(replacement)
    await this.page.locator('#newPasswordRepeat').fill(replacement)
    await this.page.locator('#changeButton').click()
  }

  async addAddress (address: NewAddress) {
    await this.page.getByRole('button', { name: 'Add New Address' }).click()
    const form = this.page.locator('#address-form')
    await form.getByLabel('Name').fill(address.fullName)
    await form.getByLabel('Country').fill(address.country)
    await form.getByLabel('Mobile Number').fill(String(address.mobileNum))
    await form.getByLabel('ZIP Code').fill(address.zipCode)
    await form.getByLabel('Address').fill(address.streetAddress)
    await form.getByLabel('City').fill(address.city)
    await form.getByLabel('State').fill(address.state)
    await form.locator('#submitButton').click()
  }
}
