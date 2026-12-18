import { type Locator, type Page } from '@playwright/test'
import { type NewCustomer } from '../data/customer'

export class RegistrationPage {
  readonly registerButton: Locator
  readonly serverError: Locator
  readonly fieldErrors: Locator

  constructor (private readonly page: Page) {
    this.registerButton = page.locator('#registerButton')
    this.serverError = page.locator('app-register p[role=alert]')
    this.fieldErrors = page.locator('app-register mat-error')
  }

  async open () {
    const securityQuestions = this.page.waitForResponse('**/api/SecurityQuestions/')
    await this.page.goto('/#/register')
    await securityQuestions
  }

  async fill (customer: NewCustomer, repeatedPassword = customer.password) {
    await this.page.locator('#emailControl').fill(customer.email)
    await this.page.locator('#passwordControl').fill(customer.password)
    await this.page.locator('#repeatPasswordControl').fill(repeatedPassword)
    await this.page.locator('#securityQuestionControl').click()
    await this.page.getByRole('option').first().click()
    await this.page.locator('#securityAnswerControl').fill(customer.securityAnswer)
    await this.page.locator('#securityAnswerControl').blur()
  }

  async submit () {
    await this.registerButton.click()
  }
}
