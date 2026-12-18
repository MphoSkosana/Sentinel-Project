import { expect, test } from '../fixtures/test'

test.describe('Access to protected pages', () => {
  test('visitors cannot open saved addresses', { tag: ['@UI-10', '@PR-04'] }, async ({ accountPage }) => {
    await accountPage.openSavedAddresses()

    await expect(accountPage.accessDenied).toContainText('Please login to view this page.')
  })

  test('customers cannot open the administration page', { tag: ['@UI-11', '@PR-04'] }, async ({ accountPage, administrationPage, customer }) => {
    await administrationPage.open()

    await expect(accountPage.accessDenied).toContainText('You are not allowed to access this page!')
    await expect(administrationPage.heading).toBeHidden()
  })

  test('administrators see the registered users', { tag: ['@UI-12', '@PR-04'] }, async ({ admin, administrationPage }) => {
    await administrationPage.open()

    await expect(administrationPage.heading).toBeVisible()
    await expect(administrationPage.users).toHaveCount(10)
  })

  test('logging out closes access to the account', { tag: ['@UI-13', '@PR-04'] }, async ({ accountPage, customer, navigationBar }) => {
    await accountPage.openSavedAddresses()
    await expect(accountPage.savedAddresses).toBeVisible()
    await navigationBar.logOut()
    await accountPage.openSavedAddresses()

    await expect(accountPage.accessDenied).toContainText('Please login to view this page.')
  })
})
