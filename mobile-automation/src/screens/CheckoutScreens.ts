import { BaseScreen } from './BaseScreen';
import { byId, byText, scrollToText } from '../helpers/platform';

async function fill(label: string, value: string): Promise<void> {
  const field = byId(`${label} input field`);
  await field.waitForDisplayed();
  await field.clearValue();
  if (value) await field.setValue(value);
}

async function hideKeyboardIfShown(): Promise<void> {
  if (await driver.isKeyboardShown()) await driver.hideKeyboard().catch(() => undefined);
}

export type Address = { fullName: string; addressLine1: string; city: string; zipCode: string; country: string };
export type Card = { fullName: string; number: string; expiry: string; cvv: string };

class CheckoutAddressScreen extends BaseScreen {
  constructor() {
    super('checkout address screen');
  }

  async enter(a: Address): Promise<void> {
    await fill('Full Name*', a.fullName);
    await fill('Address Line 1*', a.addressLine1);
    await fill('City*', a.city);
    await fill('Zip Code*', a.zipCode);
    await fill('Country*', a.country);
    await hideKeyboardIfShown();
  }

  async toPayment(): Promise<void> {
    await byId('To Payment button').click();
  }

  async waitForError(message: string): Promise<void> {
    await scrollToText(message);
    await byText(message).waitForDisplayed();
  }
}

class CheckoutPaymentScreen extends BaseScreen {
  constructor() {
    super('checkout payment screen');
  }

  async enter(c: Card): Promise<void> {
    await fill('Full Name*', c.fullName);
    await fill('Card Number*', c.number);
    await fill('Expiration Date*', c.expiry);
    await fill('Security Code*', c.cvv);
    await hideKeyboardIfShown();
  }

  async reviewOrder(): Promise<void> {
    await byId('Review Order button').click();
  }
}

class ReviewOrderScreen extends BaseScreen {
  constructor() {
    super('checkout review order screen');
  }

  async showsText(text: string): Promise<boolean> {
    await scrollToText(text);
    return byText(text).isDisplayed();
  }

  async placeOrder(): Promise<void> {
    await byId('Place Order button').click();
  }
}

class CheckoutCompleteScreen extends BaseScreen {
  constructor() {
    super('checkout complete screen');
  }

  async continueShopping(): Promise<void> {
    await byId('Continue Shopping button').click();
  }
}

export const checkoutAddress = new CheckoutAddressScreen();
export const checkoutPayment = new CheckoutPaymentScreen();
export const reviewOrder = new ReviewOrderScreen();
export const checkoutComplete = new CheckoutCompleteScreen();
