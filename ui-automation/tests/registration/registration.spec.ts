import { test, expect } from '../../src/fixtures/test';
import { passwordOfLength, uniqueEmail } from '../../src/utils/testData';
import invalidEmails from '../../src/data/invalidEmails.json';
import passwordBoundaries from '../../src/data/passwordBoundaries.json';

const PASSWORD_LENGTH_ERROR = 'Password must be 5-40 characters long.';

test.describe('Registration @registration', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.open();
  });

  test('TC-REG-001 valid email and password creates an account @PR-01 @smoke', async ({ registerPage, page }) => {
    await registerPage.register({ email: uniqueEmail(), password: 'Valid#123' });

    await expect(page).toHaveURL(/#\/login/);
    await expect(registerPage.snackBar).toContainText('Registration completed successfully');
  });

  test('TC-REG-003 already registered email is refused @PR-02', async ({ registerPage, customer, page }) => {
    await registerPage.register({ email: customer.email, password: 'Valid#123' });

    await expect(page.getByText(/email must be unique/i)).toBeVisible();
    await expect(page).toHaveURL(/#\/register/);
  });

  test('TC-REG-004 registered email in different letter case is refused @PR-02', async ({ registerPage, customer, page }) => {
    await registerPage.register({ email: customer.email.toUpperCase(), password: 'Valid#123' });

    await expect(page.getByText(/email must be unique/i)).toBeVisible();
  });

  test('TC-REG-006 empty email shows a mandatory-field message @PR-02', async ({ registerPage }) => {
    await registerPage.email.focus();
    await registerPage.email.blur();

    await expect(registerPage.error('Please provide an email address.')).toBeVisible();
    await expect(registerPage.registerButton).toBeDisabled();
  });

  for (const { case: name, email, tc } of invalidEmails) {
    test(`${tc} invalid email format is rejected: ${name} @PR-02`, async ({ registerPage }) => {
      await registerPage.fill({ email, password: 'Valid#123' });

      await expect(registerPage.error('Email address is not valid.')).toBeVisible();
      await expect(registerPage.registerButton).toBeDisabled();
    });
  }

  for (const { length, valid, tc } of passwordBoundaries) {
    test(`${tc} password of ${length} characters is ${valid ? 'accepted' : 'rejected'} (BVA) @PR-03`, async ({ registerPage }) => {
      await registerPage.fill({ email: uniqueEmail(), password: passwordOfLength(length) });

      if (valid) {
        await expect(registerPage.error(PASSWORD_LENGTH_ERROR)).toBeHidden();
        await expect(registerPage.registerButton).toBeEnabled();
      } else {
        // Below the minimum the form shows a length error. Above the maximum the
        // field may instead stop accepting characters; either way the password
        // must never be stored longer than 40 characters or be submittable.
        expect((await registerPage.password.inputValue()).length).toBeLessThanOrEqual(40);
        if (length < 5) await expect(registerPage.error(PASSWORD_LENGTH_ERROR)).toBeVisible();
        await expect(registerPage.registerButton).toBeDisabled();
      }
    });
  }

  test('TC-REG-037 mismatched repeat password blocks registration @PR-03', async ({ registerPage }) => {
    await registerPage.fill({ email: uniqueEmail(), password: 'Valid#123', repeatPassword: 'Valid#124' });

    await expect(registerPage.error('Passwords do not match')).toBeVisible();
    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-REG-038 changing the password after a match makes the form invalid again @PR-03', async ({ registerPage }) => {
    await registerPage.fill({ email: uniqueEmail(), password: 'Valid#123' });
    await expect(registerPage.registerButton).toBeEnabled();

    await registerPage.password.fill('Valid#999');
    await registerPage.password.blur();

    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-REG-039 security question is mandatory @PR-02', async ({ registerPage }) => {
    await registerPage.fill({ email: uniqueEmail(), password: 'Valid#123', securityQuestion: null });

    await expect(registerPage.registerButton).toBeDisabled();
  });

  test('TC-REG-040 security answer is mandatory @PR-02', async ({ registerPage }) => {
    await registerPage.fill({ email: uniqueEmail(), password: 'Valid#123', securityAnswer: '' });

    await expect(registerPage.error('Please provide an answer to your security question.')).toBeVisible();
    await expect(registerPage.registerButton).toBeDisabled();
  });
});
