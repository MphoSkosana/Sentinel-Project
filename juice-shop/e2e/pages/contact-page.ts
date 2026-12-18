import { type Page } from '@playwright/test'

export class ContactPage {
  private captchaAnswer = ''

  constructor (private readonly page: Page) {}

  async open () {
    const captcha = this.page.waitForResponse('**/rest/captcha/')
    await this.page.goto('/#/contact')
    this.captchaAnswer = (await (await captcha).json()).answer
  }

  async sendFeedback (comment: string, stars: number) {
    const form = this.page.locator('#feedback-form')
    await form.locator('#comment').fill(comment)
    await form.getByRole('slider').fill(String(stars))
    await form.locator('#captchaControl').fill(this.captchaAnswer)
    await form.locator('#submitButton').click()
  }
}
