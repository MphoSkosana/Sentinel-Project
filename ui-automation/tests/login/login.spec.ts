import { test, expect } from '../../src/fixtures/test';
import { uniqueEmail } from '../../src/utils/testData';

const GENERIC_LOGIN_ERROR = 'Invalid email or password.';

test.describe('Login and session @login', () => {
  test('TC-REG-002 customer created via API can log in through the UI @PR-04 @smoke', async ({ loginPage, customer, page }) => {
    await loginPage.open();
    await loginPage.login(customer.email, customer.password);

    await expect(page).toHaveURL(/#\/search/);
    await loginPage.openAccountMenu();
    await expect(loginPage.accountMenuUser()).toContainText(customer.email);
  });

  test('TC-REG-018 wrong password shows the generic error @PR-05', async ({ loginPage, customer }) => {
    await loginPage.open();
    await loginPage.login(customer.email, 'Wrong#999');

    await expect(loginPage.errorMessage).toHaveText(GENERIC_LOGIN_ERROR);
  });

  test('TC-REG-017 unregistered email shows the same generic error (no user enumeration) @PR-05', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(uniqueEmail('nobody'), 'Valid#123');

    await expect(loginPage.errorMessage).toHaveText(GENERIC_LOGIN_ERROR);
  });

  test('password field is masked @PR-05', async ({ loginPage }) => {
    await loginPage.open();
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('logout ends the session in the browser @PR-06', async ({ loginAs, customer, loginPage, page }) => {
    await loginAs(customer);
    await page.goto('/#/search');
    await loginPage.logout();

    await loginPage.openAccountMenu();
    await expect(page.locator('#navbarLoginButton')).toBeVisible();
    const token = await page.evaluate(() => window.localStorage.getItem('token'));
    expect(token).toBeNull();
  });

  test('saved addresses page is refused to a logged-out visitor @PR-09', async ({ savedAddressesPage }) => {
    await savedAddressesPage.open();

    await expect(savedAddressesPage.loginRequiredMessage).toBeVisible();
    await expect(savedAddressesPage.addNewAddressButton).toHaveCount(0);
  });
});
