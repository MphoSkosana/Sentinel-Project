import { expect } from '@playwright/test';
import { When, Then } from './fixtures';
import { uniqueEmail } from '../../src/utils/testData';

When('I log in as that customer', async ({ loginPage, world }) => {
  await loginPage.open();
  await loginPage.login(world.existing!.email, world.existing!.password);
});

When('I log in as that customer with the password {string}', async ({ loginPage, world }, password: string) => {
  await loginPage.open();
  await loginPage.login(world.existing!.email, password);
});

When('I log in with an email that is not registered', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login(uniqueEmail('nobody'), 'Valid#123');
});

Then('I am logged in as that customer', async ({ loginPage, world }) => {
  await loginPage.openAccountMenu();
  await expect(loginPage.accountMenuUser()).toContainText(world.existing!.email);
});

Then('I see the login error {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errorMessage).toHaveText(message);
});
