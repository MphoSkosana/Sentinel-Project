import { expect } from '@playwright/test';
// playwright-bdd's test is a normal Playwright test plus BDD hooks, so one fixture set serves both layers.
import { test as base } from 'playwright-bdd';
import { env } from '../config/env';
import { JuiceShopApi, Session, TestUser } from '../api/JuiceShopApi';
import { BasketPage, LoginPage, RegisterPage, SavedAddressesPage, SearchPage } from '../pages';

type Fixtures = {
  api: JuiceShopApi;
  /** A brand-new customer created through the API (never through the UI). */
  customer: TestUser;
  /** Logs a user in by injecting an API-issued session into the browser. */
  loginAs: (user: TestUser) => Promise<Session>;
  registerPage: RegisterPage;
  loginPage: LoginPage;
  searchPage: SearchPage;
  basketPage: BasketPage;
  savedAddressesPage: SavedAddressesPage;
};

export const test = base.extend<Fixtures>({
  // Dismiss the welcome banner and cookie notice so they never cover the page under test.
  context: async ({ context }, use) => {
    const url = new URL(env.baseUrl);
    await context.addCookies(
      ['welcomebanner_status', 'cookieconsent_status'].map((name) => ({
        name,
        value: 'dismiss',
        domain: url.hostname,
        path: '/',
      })),
    );
    await use(context);
  },

  api: async ({ request }, use) => {
    await use(new JuiceShopApi(request));
  },

  customer: async ({ api }, use) => {
    await use(await api.createUser());
  },

  loginAs: async ({ api, context }, use) => {
    await use(async (user) => {
      const session = await api.login(user);
      const url = new URL(env.baseUrl);
      await context.addCookies([{ name: 'token', value: session.token, domain: url.hostname, path: '/' }]);
      // Seed the session once per tab, so a later logout in the test is not undone on reload.
      await context.addInitScript(({ token, bid }) => {
        if (window.sessionStorage.getItem('sentinel_seeded')) return;
        window.sessionStorage.setItem('sentinel_seeded', '1');
        window.localStorage.setItem('token', token);
        window.sessionStorage.setItem('bid', bid);
      }, { token: session.token, bid: session.basketId });
      return session;
    });
  },

  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  basketPage: async ({ page }, use) => use(new BasketPage(page)),
  savedAddressesPage: async ({ page }, use) => use(new SavedAddressesPage(page)),
});

export { expect };
