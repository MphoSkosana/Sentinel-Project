import { type Locator, type Page } from '@playwright/test'
import { type Credentials } from '../config/environment'

export class LoginPage {
  readonly error: Locator

  constructor (private readonly page: Page) {
    this.error = page.locator('app-login').getByRole('alert')
  }

  async open () {
    await this.page.goto('/#/login')
  }

  async logIn ({ email, password }: Credentials) {
    await this.page.locator('#email').fill(email)
    await this.page.locator('#password').fill(password)
    await this.page.locator('#loginButton').click()
  }
}
