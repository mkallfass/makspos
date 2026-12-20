/**
 * The `test` every spec imports: the plain Playwright test with the fake API installed and
 * the till already on screen.
 *
 * The routes have to be in place before the first navigation — `main.ts` awaits
 * `GET /api/config` before it mounts the app — which is what the dependency of `orderPage`
 * on `api` guarantees.
 */
import { test as base } from '@playwright/test'
import { PosApi } from './pos-api'
import { OrderPage } from './pages'

interface PosFixtures {
  /** The fake backend: the catalogue it serves and the orders it has taken. */
  api: PosApi
  /** The order screen, opened and with the catalogue loaded. */
  orderPage: OrderPage
}

export const test = base.extend<PosFixtures>({
  api: async ({ page }, use) => {
    const api = new PosApi()
    await api.install(page)
    await use(api)
  },

  orderPage: async ({ page, api }, use) => {
    const orderPage = new OrderPage(page)
    await orderPage.open()
    // The catalogue is fetched after mounting; waiting for it keeps that out of the specs.
    await orderPage.catalogueTile(api.products[0].name).waitFor()
    await use(orderPage)
  }
})

export { expect } from '@playwright/test'
