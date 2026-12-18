import { newPassword } from '../data/customer'
import { expect } from '../fixtures/test'
import { Given, Then, When } from './bdd'

Given('I am a registered customer', async ({ registeredCustomer }) => {
  expect(registeredCustomer.token).toBeTruthy()
})

Given('I am logged in', async ({ customer }) => {
  expect(customer.token).toBeTruthy()
})

When('I log in with my password', async ({ loginPage, registeredCustomer }) => {
  await loginPage.open()
  await loginPage.logIn(registeredCustomer)
})

When('I log in with a wrong password', async ({ loginPage, registeredCustomer }) => {
  await loginPage.open()
  await loginPage.logIn({ email: registeredCustomer.email, password: newPassword() })
})

Then('I see the product catalog', async ({ catalogPage, page }) => {
  await expect(page).toHaveURL(/#\/search/)
  await expect(catalogPage.productNames.first()).toBeVisible()
})

Then('the account menu shows my email address', async ({ navigationBar, registeredCustomer }) => {
  await navigationBar.openAccountMenu()
  await expect(navigationBar.accountMenu).toContainText(registeredCustomer.email)
})

Then('I am told {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.error).toHaveText(message)
})
