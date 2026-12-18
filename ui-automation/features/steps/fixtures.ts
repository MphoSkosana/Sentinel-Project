import { test as base } from '../../src/fixtures/test';
import { createBdd } from 'playwright-bdd';
import { TestUser } from '../../src/api/JuiceShopApi';

/** Per-scenario state shared between steps. */
type World = { existing?: TestUser };

export const test = base.extend<{ world: World }>({
  world: async ({}, use) => use({}),
});

export const { Given, When, Then } = createBdd(test);
