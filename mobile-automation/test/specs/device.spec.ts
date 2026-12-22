import Navigation from '../../src/screens/Navigation';
import CatalogScreen from '../../src/screens/CatalogScreen';
import ProductScreen from '../../src/screens/ProductScreen';
import CartScreen from '../../src/screens/CartScreen';
import { appIsInForeground, byTextContaining, openDeepLink, resetApp } from '../../src/helpers/platform';
import products from '../../src/data/products.json';

// Mobile-only risks: interruptions and deep links coming from outside the app.
describe('Device behaviour @device', () => {
  beforeEach(async () => {
    await resetApp();
    await CatalogScreen.waitForIsShown();
  });

  it('MOB-18 cart and screen survive the app going to the background (call, notification) [MR-07]', async () => {
    await openDeepLink(`product-details/${products.fleeceJacket.id}`);
    await ProductScreen.waitForIsShown();
    await ProductScreen.addToCart();
    await Navigation.waitForCartCount(1);

    await driver.background(5); // home button, then back after 5 s

    await ProductScreen.waitForIsShown();
    expect(await Navigation.cartCount()).toBe(1);
  });

  it('MOB-19 deep link to a product that does not exist shows a friendly message [MR-08]', async () => {
    await openDeepLink('product-details/999');
    await byTextContaining("can't find").waitForDisplayed();
    expect(await appIsInForeground()).toBe(true);
  });

  // A shared or outdated link (e.g. from a marketing SMS) can reference a product that was removed.
  it('MOB-20 deep link that adds an unknown product to the cart does not crash the app [MR-08]', async () => {
    await openDeepLink('cart/id=999&amount=1');
    await driver.waitUntil(async () => (await appIsInForeground()) && (await CartScreen.isShown()), {
      timeout: 15_000,
      timeoutMsg: 'app did not show the cart after an unknown-product deep link (crashed or blank)',
    });
  });
});
