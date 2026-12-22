import Navigation from '../../src/screens/Navigation';
import CatalogScreen from '../../src/screens/CatalogScreen';
import ProductScreen from '../../src/screens/ProductScreen';
import CartScreen from '../../src/screens/CartScreen';
import { openDeepLink, resetApp } from '../../src/helpers/platform';
import products from '../../src/data/products.json';

const money = (n: number) => Math.round(n * 100) / 100;

describe('Catalog and cart @cart', () => {
  beforeEach(async () => {
    await resetApp();
    await CatalogScreen.waitForIsShown();
  });

  it('MOB-10 catalog price matches the product page price [MR-04]', async () => {
    const names = await CatalogScreen.visibleProductNames();
    expect(names).toContain(products.backpack.name);
    await CatalogScreen.openProduct(products.backpack.name);
    await ProductScreen.waitForIsShown();
    expect(await ProductScreen.price()).toBe(products.backpack.price);
  });

  it('MOB-11 adding quantity 2 updates the badge, item count and total [MR-04]', async () => {
    await CatalogScreen.openProduct(products.backpack.name);
    await ProductScreen.waitForIsShown();
    await ProductScreen.increase();
    expect(await ProductScreen.quantity()).toBe(2);
    await ProductScreen.addToCart();
    await Navigation.waitForCartCount(2);

    await Navigation.openCart();
    await CartScreen.waitForIsShown();
    expect(await CartScreen.totalItems()).toBe(2);
    expect(await CartScreen.totalPrice()).toBe(money(products.backpack.price * 2));
  });

  // BVA on the quantity counter: 1 -> 0 (invalid, nothing may be added) -> 1 (valid).
  it('MOB-12 quantity 0 adds nothing; quantity 1 adds one item [MR-04]', async () => {
    await openDeepLink(`product-details/${products.bikeLight.id}`);
    await ProductScreen.waitForIsShown();
    await ProductScreen.decrease();
    expect(await ProductScreen.quantity()).toBe(0);
    await ProductScreen.addToCart();
    expect(await Navigation.cartCount()).toBe(0);

    await ProductScreen.increase();
    expect(await ProductScreen.quantity()).toBe(1);
    await ProductScreen.addToCart();
    await Navigation.waitForCartCount(1);
  });

  it('MOB-13 adding the same product twice adds up quantity and price [MR-04]', async () => {
    await openDeepLink(`product-details/${products.boltTShirt.id}`);
    await ProductScreen.waitForIsShown();
    await ProductScreen.increase();
    await ProductScreen.addToCart();
    await Navigation.waitForCartCount(2);
    await ProductScreen.addToCart(); // counter still shows 2
    await Navigation.waitForCartCount(4);

    await Navigation.openCart();
    await CartScreen.waitForIsShown();
    expect(await CartScreen.rowCount()).toBe(1);
    expect(await CartScreen.totalItems()).toBe(4);
    expect(await CartScreen.totalPrice()).toBe(money(products.boltTShirt.price * 4));
  });

  it('MOB-14 removing the only item empties the cart [MR-04]', async () => {
    await openDeepLink(`cart/id=${products.onesie.id}&amount=1`);
    await CartScreen.waitForIsShown();
    expect(await CartScreen.rowNames()).toEqual([products.onesie.name]);
    await CartScreen.removeFirstItem();
    await driver.waitUntil(() => CartScreen.isEmpty(), { timeoutMsg: 'cart never showed the empty state' });
    expect(await Navigation.cartCount()).toBe(0);
  });

  it('MOB-15 sorting by price ascending lists the cheapest product first [MR-05]', async () => {
    await CatalogScreen.sortBy('priceAsc');
    const prices = await CatalogScreen.visiblePrices();
    expect(prices.length).toBeGreaterThan(1);
    expect(prices[0]).toBe(Math.min(...Object.values(products).map((p) => p.price)));
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
  });
});
