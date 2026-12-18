import { type Address, type Product } from '../api/shop-api'
import { couponForThisMonth } from '../data/coupon'
import { deliveries, price, products } from '../data/products'
import { expect, test } from '../fixtures/test'

const oneDayDeliveryFee = 0.99

test.describe('Checkout', () => {
  let address: Address
  let product: Product

  test.beforeEach(async ({ api, basketPage, customer }) => {
    product = await api.addToBasket(customer, products.eggfruitJuice)
    address = await api.addAddress(customer)
    await api.addCard(customer)
    await basketPage.open()
    await basketPage.checkOut()
  })

  test('a customer can order with a saved card', { tag: ['@UI-21', '@PR-07'] }, async ({ checkoutPage, navigationBar }) => {
    await checkoutPage.chooseSavedAddress()
    await checkoutPage.chooseDelivery(deliveries.standard)
    await checkoutPage.payWithSavedCard()
    await checkoutPage.placeOrder()

    await expect(checkoutPage.confirmation).toContainText('Thank you for your purchase!')
    await expect(checkoutPage.confirmation).toContainText(product.name)
    await expect(checkoutPage.confirmation).toContainText(address.streetAddress)
    await expect(navigationBar.basketCount).toHaveText('0')
  })

  test('the delivery fee is added to the total', { tag: ['@UI-22', '@PR-08'] }, async ({ checkoutPage }) => {
    await checkoutPage.chooseSavedAddress()
    await checkoutPage.chooseDelivery(deliveries.oneDay)
    await checkoutPage.payWithSavedCard()

    await expect(checkoutPage.summaryAmount('Items')).toHaveText(price(product.price))
    await expect(checkoutPage.summaryAmount('Delivery')).toHaveText(price(oneDayDeliveryFee))
    await expect(checkoutPage.summaryAmount('Total Price')).toHaveText(price(product.price + oneDayDeliveryFee))
  })

  test('a valid coupon lowers the amount charged', { tag: ['@UI-23', '@PR-08'] }, async ({ checkoutPage }) => {
    const discount = product.price * 0.1
    await checkoutPage.chooseSavedAddress()
    await checkoutPage.chooseDelivery(deliveries.standard)
    await checkoutPage.redeemCoupon(couponForThisMonth(10))
    await expect(checkoutPage.couponConfirmation).toHaveText('Your discount of 10% will be applied during checkout.')
    await checkoutPage.payWithSavedCard()
    await expect(checkoutPage.summaryAmount('Promotion')).toHaveText(price(discount))
    await checkoutPage.placeOrder()

    await expect(checkoutPage.confirmation).toContainText('Thank you for your purchase!')
    await expect(checkoutPage.confirmation.locator('.total-row').last()).toHaveText(price(product.price - discount))
  })

  test('an invalid coupon gives no discount', { tag: ['@UI-24', '@PR-08'] }, async ({ checkoutPage }) => {
    await checkoutPage.chooseSavedAddress()
    await checkoutPage.chooseDelivery(deliveries.standard)
    await checkoutPage.redeemCoupon('0000000000')
    await expect(checkoutPage.couponError).toHaveText('Invalid coupon.')
    await checkoutPage.payWithSavedCard()

    await expect(checkoutPage.summaryAmount('Promotion')).toHaveText(price(0))
    await expect(checkoutPage.summaryAmount('Total Price')).toHaveText(price(product.price))
  })

  test('an empty wallet cannot pay', { tag: ['@UI-25', '@PR-08'] }, async ({ checkoutPage }) => {
    await checkoutPage.chooseSavedAddress()
    await checkoutPage.chooseDelivery(deliveries.standard)

    await expect(checkoutPage.payWithWalletButton).toHaveText(new RegExp(`Pay ${product.price.toFixed(2)}¤`))
    await expect(checkoutPage.payWithWalletButton).toBeDisabled()
  })
})
