import { newCustomer, newPassword } from '../data/customer'
import { expect, test } from '../fixtures/test'

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open()
  })

  test('a registered customer can log in', { tag: ['@UI-07', '@PR-03'] }, async ({ loginPage, navigationBar, page, registeredCustomer }) => {
    await loginPage.logIn(registeredCustomer)

    await expect(page).toHaveURL(/#\/search/)
    await navigationBar.openAccountMenu()
    await expect(navigationBar.accountMenu).toContainText(registeredCustomer.email)
  })

  test('a wrong password is refused', { tag: ['@UI-08', '@PR-03'] }, async ({ loginPage, registeredCustomer }) => {
    await loginPage.logIn({ email: registeredCustomer.email, password: newPassword() })

    await expect(loginPage.error).toHaveText('Invalid email or password.')
  })

  test('an unknown email gets the same message as a wrong password', { tag: ['@UI-09', '@PR-03'] }, async ({ loginPage }) => {
    await loginPage.logIn(newCustomer())

    await expect(loginPage.error).toHaveText('Invalid email or password.')
  })
})
