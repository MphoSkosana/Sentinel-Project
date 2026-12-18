import { newAddress, newPassword } from '../data/customer'
import { products } from '../data/products'
import { expect, test } from '../fixtures/test'

test.describe('Customer account', () => {
  test('a changed password replaces the old one', { tag: ['@UI-26', '@PR-09'] }, async ({ accountPage, customer, loginPage, navigationBar, page }) => {
    const replacement = newPassword()
    await accountPage.changePassword(customer.password, replacement)
    await expect(accountPage.passwordConfirmation).toHaveText('Your password was successfully changed.')
    await navigationBar.logOut()
    await loginPage.open()
    await loginPage.logIn(customer)
    await expect(loginPage.error).toHaveText('Invalid email or password.')
    await loginPage.logIn({ email: customer.email, password: replacement })

    await expect(page).toHaveURL(/#\/search/)
  })

  test('changing the password requires the current one', { tag: ['@UI-27', '@PR-09'] }, async ({ accountPage, customer }) => {
    await accountPage.changePassword(newPassword(), newPassword())

    await expect(accountPage.passwordError).toHaveText('Current password is not correct.')
  })

  test('a new address is saved', { tag: ['@UI-28', '@PR-09'] }, async ({ accountPage, customer }) => {
    const address = newAddress()
    await accountPage.openSavedAddresses()
    await accountPage.addAddress(address)

    await expect(accountPage.savedAddresses).toContainText(address.fullName)
    await expect(accountPage.savedAddresses).toContainText(`${address.streetAddress}, ${address.city}, ${address.state}, ${address.zipCode}`)
  })

  test('the order history lists a placed order', { tag: ['@UI-29', '@PR-09'] }, async ({ accountPage, api, customer }) => {
    const orderId = await api.placeOrder(customer, products.orangeJuice)
    await accountPage.openOrderHistory()

    await expect(accountPage.orders).toContainText(`#${orderId}`)
    await expect(accountPage.orders).toContainText(products.orangeJuice)
  })
})
