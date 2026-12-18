import { appleJuiceLimitPerCustomer, products } from '../data/products'
import { expect, test } from '../fixtures/test'

test.describe('Basket', () => {
  test('a product added from the catalog is in the basket', { tag: ['@UI-17', '@PR-06'] }, async ({ basketPage, catalogPage, customer, navigationBar }) => {
    await catalogPage.open(products.orangeJuice)
    await catalogPage.addToBasket(products.orangeJuice)
    await expect(navigationBar.notification).toContainText(`Placed ${products.orangeJuice} into basket.`)
    await expect(navigationBar.basketCount).toHaveText('1')
    await basketPage.open()

    await expect(basketPage.items).toHaveCount(1)
    await expect(basketPage.quantity(products.orangeJuice)).toHaveText('1')
  })

  test('a higher quantity raises the total', { tag: ['@UI-18', '@PR-06'] }, async ({ api, basketPage, customer }) => {
    const product = await api.addToBasket(customer, products.orangeJuice)
    await basketPage.open()
    await expect(basketPage.total).toHaveText(`Total Price: ${product.price}¤`)
    await basketPage.increaseQuantity(product.name)

    await expect(basketPage.quantity(product.name)).toHaveText('2')
    await expect(basketPage.total).toHaveText(`Total Price: ${product.price * 2}¤`)
  })

  test('the limit per customer is enforced', { tag: ['@UI-19', '@PR-06'] }, async ({ api, basketPage, customer, navigationBar }) => {
    await api.addToBasket(customer, products.appleJuice, appleJuiceLimitPerCustomer)
    await basketPage.open()
    await basketPage.increaseQuantity(products.appleJuice)

    await expect(navigationBar.notification).toContainText(`You can order only up to ${appleJuiceLimitPerCustomer} items of this product.`)
    await expect(basketPage.quantity(products.appleJuice)).toHaveText(String(appleJuiceLimitPerCustomer))
  })

  test('an emptied basket cannot be checked out', { tag: ['@UI-20', '@PR-06'] }, async ({ api, basketPage, customer }) => {
    await api.addToBasket(customer, products.orangeJuice)
    await basketPage.open()
    await expect(basketPage.checkoutButton).toBeEnabled()
    await basketPage.remove(products.orangeJuice)

    await expect(basketPage.items).toHaveCount(0)
    await expect(basketPage.checkoutButton).toBeDisabled()
  })
})
