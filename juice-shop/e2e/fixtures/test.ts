import { test as base } from 'playwright-bdd'
import { type Customer, ShopApi } from '../api/shop-api'
import { adminCredentials } from '../config/environment'
import { xrayAnnotations } from '../config/traceability'
import { AccountPage } from '../pages/account-page'
import { AdministrationPage } from '../pages/administration-page'
import { BasketPage } from '../pages/basket-page'
import { CatalogPage } from '../pages/catalog-page'
import { CheckoutPage } from '../pages/checkout-page'
import { ContactPage } from '../pages/contact-page'
import { LoginPage } from '../pages/login-page'
import { NavigationBar } from '../pages/navigation-bar'
import { RegistrationPage } from '../pages/registration-page'
import { dismissBanners, startSession } from './session'

interface Fixtures {
  traceability: void
  api: ShopApi
  registeredCustomer: Customer
  customer: Customer
  admin: void
  accountPage: AccountPage
  administrationPage: AdministrationPage
  basketPage: BasketPage
  catalogPage: CatalogPage
  checkoutPage: CheckoutPage
  contactPage: ContactPage
  loginPage: LoginPage
  navigationBar: NavigationBar
  registrationPage: RegistrationPage
}

export const test = base.extend<Fixtures>({
  traceability: [async ({}, use, testInfo) => { // eslint-disable-line no-empty-pattern
    testInfo.annotations.push(...xrayAnnotations(testInfo.tags))
    await use()
  }, { auto: true }],
  context: async ({ context }, use) => {
    await dismissBanners(context)
    await use(context)
  },
  api: async ({ request }, use) => { await use(new ShopApi(request)) },
  registeredCustomer: async ({ api }, use) => { await use(await api.createCustomer()) },
  customer: async ({ context, registeredCustomer }, use) => {
    await startSession(context, registeredCustomer)
    await use(registeredCustomer)
  },
  admin: async ({ api, context }, use) => {
    await startSession(context, await api.logIn(adminCredentials()))
    await use()
  },
  accountPage: async ({ page }, use) => { await use(new AccountPage(page)) },
  administrationPage: async ({ page }, use) => { await use(new AdministrationPage(page)) },
  basketPage: async ({ page }, use) => { await use(new BasketPage(page)) },
  catalogPage: async ({ page }, use) => { await use(new CatalogPage(page)) },
  checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)) },
  contactPage: async ({ page }, use) => { await use(new ContactPage(page)) },
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)) },
  navigationBar: async ({ page }, use) => { await use(new NavigationBar(page)) },
  registrationPage: async ({ page }, use) => { await use(new RegistrationPage(page)) }
})

export { expect } from '@playwright/test'
