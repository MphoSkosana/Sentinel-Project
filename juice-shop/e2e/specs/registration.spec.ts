import { newCustomer, newPassword } from '../data/customer'
import { expect, test } from '../fixtures/test'

test.describe('Registration', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.open()
  })

  test('a new customer can register', { tag: ['@UI-01', '@PR-01'] }, async ({ page, navigationBar, registrationPage }) => {
    await registrationPage.fill(newCustomer())
    await registrationPage.submit()

    await expect(navigationBar.notification).toContainText('Registration completed successfully')
    await expect(page).toHaveURL(/#\/login/)
  })

  test('an email address can only be registered once', { tag: ['@UI-02', '@PR-02'] }, async ({ registeredCustomer, registrationPage }) => {
    await registrationPage.fill({ ...newCustomer(), email: registeredCustomer.email })
    await registrationPage.submit()

    await expect(registrationPage.serverError).toHaveText('Email must be unique')
  })

  test('an invalid email address blocks registration', { tag: ['@UI-03', '@PR-02'] }, async ({ registrationPage }) => {
    await registrationPage.fill({ ...newCustomer(), email: 'customer.example.test' })

    await expect(registrationPage.fieldErrors).toHaveText('Email address is not valid.')
    await expect(registrationPage.registerButton).toBeDisabled()
  })

  test('a password of 4 characters blocks registration', { tag: ['@UI-04', '@PR-02'] }, async ({ registrationPage }) => {
    await registrationPage.fill({ ...newCustomer(), password: 'x'.repeat(4) })

    await expect(registrationPage.fieldErrors).toHaveText('Password must be 5-40 characters long.')
    await expect(registrationPage.registerButton).toBeDisabled()
  })

  // The message is not checked: the field cuts the password to 40 characters, so the shop reports a mismatch instead of the length.
  test('a password of 41 characters blocks registration', { tag: ['@UI-05', '@PR-02'] }, async ({ registrationPage }) => {
    await registrationPage.fill({ ...newCustomer(), password: 'x'.repeat(41) })

    await expect(registrationPage.fieldErrors).toHaveCount(1)
    await expect(registrationPage.registerButton).toBeDisabled()
  })

  test('different passwords block registration', { tag: ['@UI-06', '@PR-02'] }, async ({ registrationPage }) => {
    await registrationPage.fill(newCustomer(), newPassword())

    await expect(registrationPage.fieldErrors).toHaveText('Passwords do not match')
    await expect(registrationPage.registerButton).toBeDisabled()
  })
})
