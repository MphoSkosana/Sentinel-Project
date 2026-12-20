import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';
import { text } from '../src/contracts/contract';

const ITEM_ADDED = { 200: S.success(S.basketItem) };
const BASKET = { 200: S.success(S.basket) };
const NO_TOKEN = { 401: S.authError };
const DENIED = { 401: S.errorStatus, 403: S.errorStatus };

test.describe('Basket @basket', () => {
  test('adding a product puts it in the customer basket @positive @PR-08', async ({ api, customer }) => {
    const productId = await api.productId('Apple Juice (1000ml)');
    await api.call('POST', '/api/BasketItems', ITEM_ADDED, { token: customer.token, data: { ProductId: productId, BasketId: String(customer.basketId), quantity: 2 } });

    const basket = await api.call('GET', `/rest/basket/${customer.basketId}`, BASKET, { token: customer.token });

    expect(basket.body.data.UserId).toBe(customer.id);
    const line = basket.body.data.Products.find((p: { id: number }) => p.id === productId);
    expect(line.BasketItem.quantity).toBe(2);
  });

  test('changing quantity is saved @positive @PR-08', async ({ api, customer }) => {
    const productId = await api.productId('Apple Juice (1000ml)');
    const added = await api.call('POST', '/api/BasketItems', ITEM_ADDED, { token: customer.token, data: { ProductId: productId, BasketId: String(customer.basketId), quantity: 1 } });

    const updated = await api.call('PUT', `/api/BasketItems/${added.body.data.id}`, ITEM_ADDED, { token: customer.token, data: { quantity: 3 } });

    expect(updated.body.data.quantity).toBe(3);
  });

  for (const quantity of [0, -1]) {
    test(`quantity ${quantity} is rejected (BVA, minimum is 1) @boundary @PR-08`, async ({ api, customer }) => {
      const productId = await api.productId('Banana Juice (1000ml)');
      await api.call('POST', '/api/BasketItems', { 400: S.validationError }, { token: customer.token, data: { ProductId: productId, BasketId: String(customer.basketId), quantity } });
    });
  }

  test('basket cannot be read without a token @negative @PR-09', async ({ api, customer }) => {
    await api.call('GET', `/rest/basket/${customer.basketId}`, NO_TOKEN);
  });

  test("customer A cannot read customer B's basket @authz @PR-11", async ({ api, customer, otherCustomer }) => {
    await api.call('GET', `/rest/basket/${otherCustomer.basketId}`, DENIED, { token: customer.token });
  });

  test("customer A cannot add items to customer B's basket @authz @PR-11", async ({ api, customer, otherCustomer }) => {
    const productId = await api.productId('Apple Juice (1000ml)');
    // Refusal today is a 401 whose body looks like JSON but is sent as text/html with single quotes.
    await api.call('POST', '/api/BasketItems', { 401: text(/Invalid BasketId/), 403: S.errorStatus, 400: S.validationError }, {
      token: customer.token,
      data: { ProductId: productId, BasketId: String(otherCustomer.basketId), quantity: 1 },
    });
  });
});
