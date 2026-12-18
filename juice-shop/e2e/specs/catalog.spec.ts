import { products } from '../data/products'
import { expect, test } from '../fixtures/test'

test.describe('Product catalog', () => {
  test('search shows only matching products', { tag: ['@UI-14', '@PR-05'] }, async ({ catalogPage, navigationBar }) => {
    await catalogPage.open()
    await navigationBar.search(products.orangeJuice)

    await expect(catalogPage.productNames).toHaveText([products.orangeJuice])
  })

  test('search without a match says so', { tag: ['@UI-15', '@PR-05'] }, async ({ catalogPage, navigationBar }) => {
    await catalogPage.open()
    await navigationBar.search('no such juice')

    await expect(catalogPage.noResults).toBeVisible()
    await expect(catalogPage.productNames).toHaveCount(0)
  })

  test('product details show the price and description', { tag: ['@UI-16', '@PR-05'] }, async ({ api, catalogPage }) => {
    const product = await api.product(products.orangeJuice)
    await catalogPage.open(product.name)
    await catalogPage.openDetails(product.name)

    await expect(catalogPage.productDialog).toContainText(`${product.price}¤`)
    await expect(catalogPage.productDialog).toContainText(product.description)
  })
})
