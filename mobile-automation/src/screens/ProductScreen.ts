import { BaseScreen } from './BaseScreen';
import { byId, byText, textOf } from '../helpers/platform';

class ProductScreen extends BaseScreen {
  constructor() {
    super('product screen');
  }

  get addToCartButton() {
    return byId('Add To Cart button');
  }

  async name(expected: string): Promise<boolean> {
    return byText(expected).isDisplayed();
  }

  async price(): Promise<number> {
    return Number((await textOf(byId('product price'))).replace(/[^\d.]/g, ''));
  }

  async quantity(): Promise<number> {
    return Number(await textOf(byId('counter amount')));
  }

  async increase(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) await byId('counter plus button').click();
  }

  async decrease(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) await byId('counter minus button').click();
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

}

export default new ProductScreen();
