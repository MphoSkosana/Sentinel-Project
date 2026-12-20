import { test, expect } from '../src/fixtures/test';
import * as S from '../src/contracts/schemas';
import { env } from '../src/config/env';

const PRODUCTS = { 200: S.success(S.arrayOf(S.product)) };

test.describe('Products and reference data @products', () => {
  test('application version matches the pinned version @positive', async ({ api }) => {
    const res = await api.call('GET', '/rest/admin/application-version', { 200: S.applicationVersion });

    expect(res.body.version).toBe(env.expectedVersion);
  });

  test('product list returns the catalogue with valid prices @positive @PR-07', async ({ api }) => {
    const res = await api.call('GET', '/api/Products', PRODUCTS);

    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('search returns only products matching the term @positive @PR-07', async ({ api }) => {
    const res = await api.call('GET', '/rest/products/search?q=apple', PRODUCTS);

    expect(res.body.data.length).toBeGreaterThan(0);
    for (const p of res.body.data) expect(`${p.name} ${p.description}`.toLowerCase()).toContain('apple');
  });

  test('search with no match returns an empty list @negative @PR-07', async ({ api }) => {
    const res = await api.call('GET', '/rest/products/search?q=zzz-no-such-product', PRODUCTS);

    expect(res.body.data).toEqual([]);
  });

  test('unknown product id returns 404 @negative @PR-07', async ({ api, customer }) => {
    await api.call('GET', '/api/Products/999999', { 404: S.notFound }, { token: customer.token });
  });

  test('product reviews match the review schema @positive', async ({ api }) => {
    await api.call('GET', '/rest/products/1/reviews', { 200: S.success(S.arrayOf(S.review)) });
  });

  test('delivery methods are listed with non-negative prices @positive', async ({ api, customer }) => {
    const res = await api.call('GET', '/api/Deliverys', { 200: S.success(S.arrayOf(S.delivery)) }, { token: customer.token });

    expect(res.body.data.map((d: { name: string }) => d.name)).toEqual(expect.arrayContaining(['Standard Delivery']));
  });

  test('security questions are listed @positive @PR-01', async ({ api }) => {
    const res = await api.call('GET', '/api/SecurityQuestions', { 200: S.success(S.arrayOf(S.securityQuestion)) });

    expect(res.body.data.length).toBeGreaterThan(0);
  });
});
