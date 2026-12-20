import { test as base, expect } from '@playwright/test';
import { ApiClient, Customer } from '../api/ApiClient';

type Fixtures = {
  api: ApiClient;
  /** A fresh, logged-in customer for this test. */
  customer: Customer;
  /** A second, unrelated customer, for authorization tests (can A reach B's data?). */
  otherCustomer: Customer;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => use(new ApiClient(request)),
  customer: async ({ api }, use) => use(await api.createCustomer()),
  otherCustomer: async ({ api }, use) => use(await api.createCustomer()),
});

export { expect };
