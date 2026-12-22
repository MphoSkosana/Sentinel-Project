import { BaseScreen } from './BaseScreen';
import { allById, byId, textOf } from '../helpers/platform';

class CartScreen extends BaseScreen {
  constructor() {
    super('cart screen');
  }

  async rowCount(): Promise<number> {
    return (await allById('product row')).length;
  }

  async rowNames(): Promise<string[]> {
    const names: string[] = [];
    for (const el of await allById('product label')) names.push(await textOf(el));
    return names;
  }

  /** "Total: 2 items" -> 2 */
  async totalItems(): Promise<number> {
    return Number((await textOf(byId('total number'))).match(/\d+/)?.[0] ?? 0);
  }

  /** "$59.98" -> 59.98 */
  async totalPrice(): Promise<number> {
    return Number((await textOf(byId('total price'))).replace(/[^\d.]/g, ''));
  }

  async removeFirstItem(): Promise<void> {
    await byId('remove item').click();
  }

  async isEmpty(): Promise<boolean> {
    return byId('Go Shopping button').isDisplayed();
  }

  async proceedToCheckout(): Promise<void> {
    await byId('Proceed To Checkout button').click();
  }
}

export default new CartScreen();
