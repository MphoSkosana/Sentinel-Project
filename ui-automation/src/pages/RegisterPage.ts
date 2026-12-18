import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegistrationForm {
  email: string;
  password: string;
  repeatPassword?: string;
  securityQuestion?: string | null; // null = leave unselected
  securityAnswer?: string;
}

export class RegisterPage extends BasePage {
  protected readonly path = '/register';
  readonly email: Locator;
  readonly password: Locator;
  readonly repeatPassword: Locator;
  readonly securityQuestion: Locator;
  readonly securityAnswer: Locator;
  readonly registerButton: Locator;

  constructor(page: Page) {
    super(page);
    this.email = page.locator('#emailControl');
    this.password = page.locator('#passwordControl');
    this.repeatPassword = page.locator('#repeatPasswordControl');
    this.securityQuestion = page.locator('#securityQuestionControl');
    this.securityAnswer = page.locator('#securityAnswerControl');
    this.registerButton = page.locator('#registerButton');
  }

  /** Validation message rendered by Angular Material for any field. */
  error(text: string | RegExp): Locator {
    return this.page.locator('mat-error').filter({ hasText: text });
  }

  async chooseSecurityQuestion(question: string): Promise<void> {
    const option = this.page.getByRole('option', { name: question });
    // The Material select can ignore a click made while the form is still settling;
    // re-open it until the option list is actually shown (no fixed sleeps).
    await expect(async () => {
      if (!(await option.isVisible())) await this.securityQuestion.click();
      await expect(option).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 10_000 });
    await option.click();
  }

  /** Fills the form. Tabs out of the last field so validation messages render. */
  async fill(form: RegistrationForm): Promise<void> {
    await this.email.fill(form.email);
    await this.password.fill(form.password);
    await this.repeatPassword.fill(form.repeatPassword ?? form.password);
    if (form.securityQuestion !== null) {
      await this.chooseSecurityQuestion(form.securityQuestion ?? "Mother's maiden name?");
    }
    await this.securityAnswer.fill(form.securityAnswer ?? 'Durban');
    await this.securityAnswer.blur();
  }

  async register(form: RegistrationForm): Promise<void> {
    await this.fill(form);
    await this.registerButton.click();
  }
}
