import { BaseScreen } from './BaseScreen';
import { byId, byText } from '../helpers/platform';

class LoginScreen extends BaseScreen {
  constructor() {
    super('login screen');
  }

  get username() {
    return byId('Username input field');
  }

  get password() {
    return byId('Password input field');
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.waitForDisplayed();
    await this.username.clearValue();
    if (username) await this.username.setValue(username);
    await this.password.clearValue();
    if (password) await this.password.setValue(password);
    await this.submit();
  }

  async submit(): Promise<void> {
    if (driver.isAndroid && (await driver.isKeyboardShown())) await driver.hideKeyboard();
    await byId('Login button').click();
  }

  /** Taps the "bob@example.com" style helper link that fills both fields. */
  async autofill(username: string): Promise<void> {
    await byId(`${username}-autofill`).click();
  }

  async usernameValue(): Promise<string> {
    return this.username.getText();
  }

  /** Errors are rendered as text; we wait for the exact message the user would read. */
  async waitForError(message: string): Promise<void> {
    await byText(message).waitForDisplayed();
  }
}

export default new LoginScreen();
