import { couponForThisMonth } from '../data/coupon'
import { price } from '../data/products'
import { expect } from '../fixtures/test'
import { Given, Then, When } from './bdd'

Given('I have a saved address', async ({ api, customer }) => {
  await api.addAddress(customer)
})

Given('I have a saved card', async ({ api, customer }) => {
  await api.addCard(customer)
})

Given('my wallet holds {int}', async ({ api, customer }, balance: number) => {
  await api.topUpWallet(customer, balance)
})

When('I check out with {string}', async ({ basketPage, checkoutPage }, delivery: string) => {
  await basketPage.open()
  await basketPage.checkOut()
  await checkoutPage.chooseSavedAddress()
  await checkoutPage.chooseDelivery(delivery)
})

When('I choose my saved card', async ({ checkoutPage }) => {
  await checkoutPage.payWithSavedCard()
})

When('I pay with my saved card', async ({ checkoutPage }) => {
  await checkoutPage.payWithSavedCard()
  await checkoutPage.placeOrder()
})

When('I pay from my wallet', async ({ checkoutPage }) => {
  await checkoutPage.payWithWallet()
  await checkoutPage.placeOrder()
})

When('I redeem a coupon for {int} percent off', async ({ checkoutPage }, percent: number) => {
  await checkoutPage.redeemCoupon(couponForThisMonth(percent))
  await expect(checkoutPage.couponConfirmation).toContainText(`${percent}%`)
})

Then('my order is confirmed', async ({ checkoutPage }) => {
  await expect(checkoutPage.confirmation).toContainText('Thank you for your purchase!')
})

Then('the price of {string} is taken from the {int} in my wallet', async ({ accountPage, api }, name: string, balance: number) => {
  const product = await api.product(name)
  await accountPage.openWallet()
  await expect(accountPage.walletBalance).toHaveText((balance - product.price).toFixed(2))
})

Then('the order summary shows {int} percent off {string}', async ({ api, checkoutPage }, percent: number, name: string) => {
  const product = await api.product(name)
  const discount = product.price * percent / 100
  await expect(checkoutPage.summaryAmount('Promotion')).toHaveText(price(discount))
  await expect(checkoutPage.summaryAmount('Total Price')).toHaveText(price(product.price - discount))
})
