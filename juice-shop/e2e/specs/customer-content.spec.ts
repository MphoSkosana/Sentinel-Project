import { randomUUID } from 'node:crypto'
import { products } from '../data/products'
import { expect, test } from '../fixtures/test'

test.describe('Customer content', () => {
  test('markup in a review is shown as text', { tag: ['@UI-30', '@PR-10'] }, async ({ catalogPage, customer }) => {
    const review = `<img src="x" alt="${randomUUID()}">`
    await catalogPage.open(products.orangeJuice)
    await catalogPage.openDetails(products.orangeJuice)
    await catalogPage.writeReview(review)
    await catalogPage.showReviews()

    await expect(catalogPage.reviews.filter({ hasText: review })).toBeVisible()
    await expect(catalogPage.reviews.locator('img')).toHaveCount(0)
  })

  test('customer feedback is accepted', { tag: ['@UI-31', '@PR-10'] }, async ({ contactPage, navigationBar }) => {
    await contactPage.open()
    await contactPage.sendFeedback('Fast delivery', 4)

    await expect(navigationBar.notification).toContainText('Thank you for your feedback.')
  })
})
