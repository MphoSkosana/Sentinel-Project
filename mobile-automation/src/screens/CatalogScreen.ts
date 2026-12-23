import { BaseScreen } from './BaseScreen';
import { allById, byId, byText, textOf } from '../helpers/platform';

export type SortOption = 'nameAsc' | 'nameDesc' | 'priceAsc' | 'priceDesc';

class CatalogScreen extends BaseScreen {
  constructor() {
    super('products screen');
  }

  /** Names of the products currently rendered on screen (top of the list). */
  async visibleProductNames(): Promise<string[]> {
    await byId('store item text').waitForDisplayed();
    const names: string[] = [];
    for (const el of await allById('store item text')) names.push(await textOf(el));
    return names;
  }

  async visiblePrices(): Promise<number[]> {
    await byId('store item price').waitForDisplayed();
    const prices: number[] = [];
    for (const el of await allById('store item price')) {
      prices.push(Number((await textOf(el)).replace(/[^\d.]/g, '')));
    }
    return prices;
  }

  async openProduct(name: string): Promise<void> {
    const product = byText(name);
    await product.waitForDisplayed();
    await product.click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await byId('sort button').click();
    // The modal's own container is not exposed to accessibility, so wait on the option itself.
    await byId(option).waitForDisplayed();
    await byId(option).click();
    await byId(option).waitForDisplayed({ reverse: true });
  }
}

export default new CatalogScreen();
