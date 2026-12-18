import { expect } from '@playwright/test';
import { Given, When, Then } from './fixtures';
import { passwordOfLength, uniqueEmail } from '../../src/utils/testData';

Given('I am on the registration page', async ({ registerPage }) => {
  await registerPage.open();
});

Given('a customer already exists', async ({ api, world }) => {
  world.existing = await api.createUser();
});

When('I register with a new email and the password {string}', async ({ registerPage }, password: string) => {
  await registerPage.register({ email: uniqueEmail(), password });
});

When("I register with that customer's email", async ({ registerPage, world }) => {
  await registerPage.register({ email: world.existing!.email, password: 'Valid#123' });
});

When('I fill in the form with the email {string} and the password {string}', async ({ registerPage }, email: string, password: string) => {
  await registerPage.fill({ email, password });
});

When('I fill in the form with a new email and a password of {int} characters', async ({ registerPage }, length: number) => {
  await registerPage.fill({ email: uniqueEmail(), password: passwordOfLength(length) });
});

When('I fill in the form with password {string} and repeat password {string}', async ({ registerPage }, password: string, repeat: string) => {
  await registerPage.fill({ email: uniqueEmail(), password, repeatPassword: repeat });
});

Then('I am taken to the login page', async ({ page }) => {
  await expect(page).toHaveURL(/#\/login/);
});

Then('I see the message {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message, { exact: false }).first()).toBeVisible();
});

Then('the field error {string} is shown', async ({ registerPage }, message: string) => {
  await expect(registerPage.error(message)).toBeVisible();
});

Then('the Register button is disabled', async ({ registerPage }) => {
  await expect(registerPage.registerButton).toBeDisabled();
});

Then('the password is {word}', async ({ registerPage }, outcome: string) => {
  const error = registerPage.error('Password must be 5-40 characters long.');
  if (outcome === 'accepted') {
    await expect(error).toBeHidden();
    await expect(registerPage.registerButton).toBeEnabled();
  } else {
    // Above 40 the field may stop accepting characters instead of showing the error.
    expect((await registerPage.password.inputValue()).length).toBeLessThanOrEqual(40);
    await expect(registerPage.registerButton).toBeDisabled();
  }
});
