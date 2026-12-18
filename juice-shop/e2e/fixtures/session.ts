import { type BrowserContext } from '@playwright/test'
import { type Session } from '../api/shop-api'
import { environment } from '../config/environment'

export async function dismissBanners (context: BrowserContext) {
  await context.addCookies([
    { name: 'cookieconsent_status', value: 'dismiss', url: environment.baseURL },
    { name: 'welcomebanner_status', value: 'dismiss', url: environment.baseURL },
    { name: 'language', value: 'en', url: environment.baseURL }
  ])
}

// The shop keeps its login in a cookie, localStorage and sessionStorage. Playwright's storageState cannot restore the last one.
export async function startSession (context: BrowserContext, { token, basketId }: Session) {
  await context.addCookies([{ name: 'token', value: token, url: environment.baseURL }])
  await context.addInitScript(({ token, basketId, origin }) => {
    if (window.location.origin !== origin || sessionStorage.getItem('e2eSessionStarted')) {
      return
    }
    localStorage.setItem('token', token)
    sessionStorage.setItem('bid', String(basketId))
    sessionStorage.setItem('e2eSessionStarted', 'true')
  }, { token, basketId, origin: new URL(environment.baseURL).origin })
}
