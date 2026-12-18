import { test, expect } from '../../src/fixtures/test';

const APPLE_JUICE = 'Apple Juice (1000ml)';
const BANANA_JUICE = 'Banana Juice (1000ml)';

test.describe('Search @search', () => {
  test('search returns only products matching the term @PR-07 @smoke', async ({ searchPage }) => {
    await searchPage.open();
    await searchPage.search('apple');

    await expect(searchPage.productNames.first()).toBeVisible();
    for (const name of await searchPage.productNames.allInnerTexts()) {
      expect(name.toLowerCase()).toContain('apple');
    }
  });

  test('search with no match tells the customer @PR-07', async ({ searchPage }) => {
    await searchPage.open();
    await searchPage.search('zzz-no-such-product');

    await expect(searchPage.noResults).toBeVisible();
    await expect(searchPage.productNames).toHaveCount(0);
  });
});

test.describe('Basket @basket', () => {
  test('items added via API appear in the basket with their quantity @PR-08 @smoke', async ({ api, customer, loginAs, basketPage }) => {
    const session = await loginAs(customer);
    await api.addToBasket(session, await api.productIdByName(APPLE_JUICE), 2);

    await basketPage.open();

    await expect(basketPage.row(APPLE_JUICE)).toBeVisible();
    await expect(basketPage.quantity(APPLE_JUICE)).toHaveText('2');
  });

  test('increasing quantity updates the basket total @PR-08', async ({ api, customer, loginAs, basketPage }) => {
    const session = await loginAs(customer);
    await api.addToBasket(session, await api.productIdByName(APPLE_JUICE), 1);
    await basketPage.open();
    const totalBefore = await basketPage.total.innerText();

    await basketPage.increase(APPLE_JUICE);

    await expect(basketPage.quantity(APPLE_JUICE)).toHaveText('2');
    await expect(basketPage.total).not.toHaveText(totalBefore);
  });

  test('removing an item takes it out of the basket @PR-08', async ({ api, customer, loginAs, basketPage }) => {
    const session = await loginAs(customer);
    await api.addToBasket(session, await api.productIdByName(APPLE_JUICE), 1);
    await api.addToBasket(session, await api.productIdByName(BANANA_JUICE), 1);
    await basketPage.open();

    await basketPage.remove(APPLE_JUICE);

    await expect(basketPage.row(APPLE_JUICE)).toHaveCount(0);
    await expect(basketPage.row(BANANA_JUICE)).toBeVisible();
  });
});

test.describe('Delivery addresses @address', () => {
  test('address created via API is listed for its owner @PR-10', async ({ api, customer, loginAs, savedAddressesPage }) => {
    const session = await loginAs(customer);
    await api.createAddress(session, {
      fullName: 'Thandi Mokoena', mobileNum: 821234567, zipCode: '2000',
      streetAddress: '12 Commissioner St', city: 'Johannesburg', state: 'Gauteng', country: 'South Africa',
    });

    await savedAddressesPage.open();

    await expect(savedAddressesPage.rows.filter({ hasText: 'Thandi Mokoena' })).toBeVisible();
  });

  test('a new customer has no saved addresses @PR-10', async ({ customer, loginAs, savedAddressesPage }) => {
    await loginAs(customer);
    await savedAddressesPage.open();

    await expect(savedAddressesPage.addNewAddressButton).toBeVisible();
    await expect(savedAddressesPage.rows).toHaveCount(0);
  });
});
