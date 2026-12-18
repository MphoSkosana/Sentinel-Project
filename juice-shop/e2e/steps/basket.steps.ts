import { expect } from '../fixtures/test'
import { Given, Then, When } from './bdd'

Given('I put {string} in my basket without logging in', async ({ catalogPage, navigationBar }, product: string) => {
  await catalogPage.open(product)
  await catalogPage.addToBasket(product)
  await expect(navigationBar.basketCount).toHaveText('1')
})

Given('my basket already contains {int} {string}', async ({ api, customer }, quantity: number, product: string) => {
  await api.addToBasket(customer, product, quantity)
})

When('I add {string} from the catalog', async ({ catalogPage, navigationBar }, product: string) => {
  await catalogPage.open(product)
  await catalogPage.addToBasket(product)
  await expect(navigationBar.notification).toContainText(`Added another ${product} to basket.`)
})

Then('my basket contains {int} {string}', async ({ basketPage, page }, quantity: number, product: string) => {
  await expect(page).toHaveURL(/#\/search/)
  await basketPage.open()
  await expect(basketPage.quantity(product)).toHaveText(String(quantity))
})
