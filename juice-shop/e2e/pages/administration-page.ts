import { type Locator, type Page } from '@playwright/test'

export class AdministrationPage {
  readonly heading: Locator
  readonly users: Locator

  constructor (private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Administration' })
    this.users = page.locator('app-administration .user-table mat-row')
  }

  async open () {
    await this.page.goto('/#/administration')
  }
}
