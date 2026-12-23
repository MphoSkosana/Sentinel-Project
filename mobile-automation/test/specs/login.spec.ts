import Navigation from '../../src/screens/Navigation';
import LoginScreen from '../../src/screens/LoginScreen';
import CatalogScreen from '../../src/screens/CatalogScreen';
import CartScreen from '../../src/screens/CartScreen';
import { checkoutAddress } from '../../src/screens/CheckoutScreens';
import { acceptNativeAlert, nativeAlertMessage, openDeepLink, resetApp } from '../../src/helpers/platform';
import { USERS } from '../../src/data/users';

// Deep-dive area A: login. Risk IDs refer to docs/mobile-risk-coverage.md.
const ERRORS = {
  usernameRequired: 'Username is required',
  passwordRequired: 'Password is required',
  noMatch: 'Provided credentials do not match any user in this service.',
  lockedOut: 'Sorry, this user has been locked out.',
};

/** Logged-in state is only visible at checkout: a logged-in user skips the login screen. */
async function expectCheckoutSkipsLogin(): Promise<void> {
  await openDeepLink('cart/id=2&amount=1');
  await CartScreen.waitForIsShown();
  await CartScreen.proceedToCheckout();
  await checkoutAddress.waitForIsShown();
}

describe('Login @login', () => {
  beforeEach(async () => {
    await resetApp();
    await CatalogScreen.waitForIsShown();
    await Navigation.goToLogin();
    await LoginScreen.waitForIsShown();
  });

  it('MOB-01 standard user logs in and can check out without logging in again [MR-01]', async () => {
    await LoginScreen.login(USERS.standard.username, USERS.standard.password);
    await CatalogScreen.waitForIsShown();
    await expectCheckoutSkipsLogin();
  });

  it('MOB-02 empty username shows "Username is required" [MR-01]', async () => {
    await LoginScreen.login('', USERS.standard.password);
    await LoginScreen.waitForError(ERRORS.usernameRequired);
    expect(await LoginScreen.isShown()).toBe(true);
  });

  it('MOB-03 empty password shows "Password is required" [MR-01]', async () => {
    await LoginScreen.login(USERS.standard.username, '');
    await LoginScreen.waitForError(ERRORS.passwordRequired);
  });

  it('MOB-04 wrong password is rejected with a generic message [MR-02]', async () => {
    await LoginScreen.login(USERS.standard.username, 'wrong-password');
    await LoginScreen.waitForError(ERRORS.noMatch);
  });

  it('MOB-05 unknown user gets the same message as a wrong password (no account enumeration) [MR-02]', async () => {
    await LoginScreen.login('nobody@example.com', USERS.standard.password);
    await LoginScreen.waitForError(ERRORS.noMatch);
  });

  it('MOB-06 locked-out user cannot log in [MR-02]', async () => {
    await LoginScreen.login(USERS.lockedOut.username, USERS.lockedOut.password);
    await LoginScreen.waitForError(ERRORS.lockedOut);
    expect(await LoginScreen.isShown()).toBe(true);
  });

  it('MOB-07 tapping the demo username autofills the form and logs in [MR-01]', async () => {
    await LoginScreen.autofill(USERS.standard.username);
    expect(await LoginScreen.usernameValue()).toBe(USERS.standard.username);
    await LoginScreen.submit();
    await CatalogScreen.waitForIsShown();
  });

  // Mobile keyboards auto-insert a space after a suggested word or e-mail address.
  it('MOB-08 username with a trailing space from keyboard autocomplete is accepted [MR-03]', async () => {
    await LoginScreen.login(`${USERS.standard.username} `, USERS.standard.password);
    await CatalogScreen.waitForIsShown();
  });

  it('MOB-09 log out confirms in a native dialog and forces login again at checkout [MR-01]', async () => {
    await LoginScreen.login(USERS.standard.username, USERS.standard.password);
    await CatalogScreen.waitForIsShown();

    await Navigation.logOut();
    expect(await nativeAlertMessage()).toContain('successfully logged out');
    await acceptNativeAlert('OK');
    await LoginScreen.waitForIsShown();

    await openDeepLink('cart/id=2&amount=1');
    await CartScreen.waitForIsShown();
    await CartScreen.proceedToCheckout();
    await LoginScreen.waitForIsShown();
  });
});
