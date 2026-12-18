import { type Locator, type Page } from '@playwright/test'

export class NavigationBar {
  readonly notification: Locator
  readonly basketCount: Locator
  readonly accountMenu: Locator
  private readonly accountButton: Locator

  constructor (private readonly page: Page) {
    this.notification = page.locator('mat-snack-bar-container')
    this.basketCount = page.getByRole('button', { name: 'Show the shopping cart' }).locator('.fa-layers-counter')
    this.accountMenu = page.getByRole('menu')
    this.accountButton = page.getByRole('button', { name: 'Show/hide account menu' })
  }

  async search (term: string) {
    await this.page.getByRole('button', { name: 'Open search' }).click()
    const input = this.page.locator('app-mat-search-bar input')
    await input.fill(term)
    await input.press('Enter')
  }

  async openAccountMenu () {
    await this.accountButton.click()
  }

  async logOut () {
    await this.openAccountMenu()
    await this.page.getByRole('menuitem', { name: 'Logout' }).click()
  }
}
