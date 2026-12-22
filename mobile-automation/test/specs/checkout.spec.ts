import CartScreen from '../../src/screens/CartScreen';
import LoginScreen from '../../src/screens/LoginScreen';
import CatalogScreen from '../../src/screens/CatalogScreen';
import { checkoutAddress, checkoutComplete, checkoutPayment, reviewOrder } from '../../src/screens/CheckoutScreens';
import { openDeepLink, resetApp } from '../../src/helpers/platform';
import { CARD, SHIPPING, USERS } from '../../src/data/users';
import products from '../../src/data/products.json';

describe('Checkout @checkout', () => {
  beforeEach(async () => {
    await resetApp();
    await CatalogScreen.waitForIsShown();
    // Set-up by deep link, not by tapping through the catalogue.
    await openDeepLink(`cart/id=${products.backpack.id}&amount=1,id=${products.bikeLight.id}&amount=2`);
    await CartScreen.waitForIsShown();
  });

  it('MOB-16 full purchase journey: cart > login > address > payment > review > complete [MR-06]', async () => {
    expect(await CartScreen.totalItems()).toBe(3);
    expect(await CartScreen.totalPrice()).toBe(49.97);

    await CartScreen.proceedToCheckout();
    await LoginScreen.waitForIsShown();
    await LoginScreen.login(USERS.standard.username, USERS.standard.password);

    await checkoutAddress.waitForIsShown();
    await checkoutAddress.enter(SHIPPING);
    await checkoutAddress.toPayment();

    await checkoutPayment.waitForIsShown();
    await checkoutPayment.enter(CARD);
    await checkoutPayment.reviewOrder();

    await reviewOrder.waitForIsShown();
    expect(await reviewOrder.showsText(SHIPPING.fullName)).toBe(true);
    await reviewOrder.placeOrder();

    await checkoutComplete.waitForIsShown();
    await checkoutComplete.continueShopping();
    await CatalogScreen.waitForIsShown();
  });

  it('MOB-17 address form blocks an empty submit and names each required field [MR-06]', async () => {
    await CartScreen.proceedToCheckout();
    await LoginScreen.login(USERS.standard.username, USERS.standard.password);
    await checkoutAddress.waitForIsShown();

    await checkoutAddress.toPayment();
    for (const msg of [
      'Please provide your full name.',
      'Please provide your address.',
      'Please provide your city.',
      'Please provide your zip code.',
      'Please provide your country.',
    ]) {
      await checkoutAddress.waitForError(msg);
    }
    expect(await checkoutAddress.isShown()).toBe(true);
  });
});
