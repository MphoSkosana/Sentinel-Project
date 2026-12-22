import { byId } from '../helpers/platform';

/** Every screen has a root container with an accessibility id; tests wait on it instead of sleeping. */
export abstract class BaseScreen {
  protected constructor(private readonly rootId: string) {}

  get root() {
    return byId(this.rootId);
  }

  async waitForIsShown(isShown = true): Promise<void> {
    await this.root.waitForDisplayed({ reverse: !isShown });
  }

  async isShown(): Promise<boolean> {
    return this.root.isDisplayed();
  }
}
