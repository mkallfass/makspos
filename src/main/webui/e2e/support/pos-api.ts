/**
 * The backend the end-to-end tests run the app against: an in-memory stand-in for the
 * Quarkus API, installed as Playwright network routes.
 *
 * The app is a static bundle talking to four JSON endpoints, so a fake that keeps the
 * posted orders is enough to walk a till through a whole shift — place an order, correct
 * the cart, read the statistics it produced. What the real backend adds on top of that is
 * file persistence and the REST contract, and both are already covered on the Kotlin side
 * (`*Test.kt` / `*IT.kt`). Mocking here keeps the suite to Node and a headless browser:
 * no JVM, no packaged jar, no data directory to prepare in CI.
 *
 * The fake follows the real API where the difference would be visible in the UI:
 * `POST /api/orders` answers 201 with the processed order, and line totals, the order
 * total and the statistics are all recomputed from the catalogue instead of being taken
 * from the payload — exactly what `OrderService` does.
 */
import type { Page, Route } from '@playwright/test'

/** A product as `GET /api/products` serves it; ids are strings, see `data/products.json`. */
export interface ApiProduct {
  id: string
  name: string
  description: string
  price: number
}

/** A line of an order, as `pos.store.ts` posts it. */
export interface ApiLineItem extends ApiProduct {
  quantity: number
  total: number
}

export interface ApiOrder {
  id?: string
  date?: string
  lineitems: ApiLineItem[]
  total: number
}

export interface ApiProductStatistics {
  id: string
  name: string
  description: string
  orderedCount: number
  revenue: number
}

export interface ApiOrderStatistics {
  orderCount: number
  overallRevenue: number
  productStatistics: ApiProductStatistics[]
}

export interface ApiConfig {
  currency: string
  paymentPresets: number[]
  productLayout: string
  labels: Record<string, string>
}

/**
 * The catalogue the tests order from — three products out of `data/products.json`, enough
 * for a cart with several lines and prices that stay readable in an assertion.
 */
export const PRODUCTS: ApiProduct[] = [
  { id: '1001', name: 'Hot Dog', description: '', price: 4 },
  { id: '2001', name: 'Beer', description: '0,4l', price: 3.5 },
  { id: '2007', name: 'Coffee', description: 'Cup', price: 1.5 }
]

/** The English labels of `data/config.properties`, the config the app is shipped with. */
export const LABELS: Record<string, string> = {
  'app.title': 'MaKs POS',
  'app.footer': 'Made with ♥️ in Baiersbronn, Germany',
  'app.menu.order': 'Order',
  'app.menu.statistics': 'Statistics',
  'cart.title': 'Cart',
  'cart.quantity': 'Quantity',
  'cart.name': 'Product',
  'cart.price': 'Price',
  'cart.total': 'Total',
  'cart.remove': 'Remove',
  'order.cancel': 'Cancel',
  'order.order': 'Order',
  'payment.title': 'Payment',
  'payment.payed': 'Payed',
  'payment.change': 'Change',
  'productlist.name': 'Product',
  'productlist.price': 'Price',
  'productlist.selection': 'Selection',
  'statistics.title': 'Order Statistics',
  'statistics.ordercount': 'Order Count',
  'statistics.overallrevenue': 'Overall Revenue',
  'statistics.productname': 'Product',
  'statistics.orderedcount': 'Ordered Count',
  'statistics.revenue': 'Revenue'
}

/**
 * The config the app is shipped with, down to the layout: `data/config.properties` says
 * `productLayout=grid`, so that is what the suite drives. `ProductList`, the table layout
 * for a till with a mouse and a keyboard, has its own unit specs.
 */
export const CONFIG: ApiConfig = {
  currency: 'EUR',
  paymentPresets: [5, 10, 20],
  productLayout: 'grid',
  labels: LABELS
}

export class PosApi {
  /** Exactly what the app posted, oldest first — payload as it left the browser. */
  readonly posted: ApiOrder[] = []

  /** What the backend made of those payloads: ids, dates and recalculated totals. */
  readonly orders: ApiOrder[] = []

  constructor(
    readonly products: ApiProduct[] = PRODUCTS,
    readonly config: ApiConfig = CONFIG
  ) {}

  /**
   * Routes the four API calls of the app to this fake. Has to run before the first
   * navigation: `main.ts` awaits `GET /api/config` before it mounts the app.
   */
  async install(page: Page): Promise<void> {
    await page.route('**/api/config', (route) => this.respond(route, this.config))
    await page.route('**/api/products', (route) => this.respond(route, this.products))
    await page.route('**/api/orders', (route) => this.placeOrder(route))
    await page.route('**/api/orders/statistics', (route) => this.respond(route, this.statistics()))
  }

  /** The catalogue entry of that name, so a test can assert against its price. */
  product(name: string): ApiProduct {
    const product = this.products.find((candidate) => candidate.name === name)
    if (!product) {
      throw new Error(`No product named "${name}" in the test catalogue`)
    }
    return product
  }

  private async placeOrder(route: Route): Promise<void> {
    const request = route.request()
    if (request.method() !== 'POST') {
      await route.fallback()
      return
    }
    const posted = request.postDataJSON() as ApiOrder
    this.posted.push(posted)
    const order = this.process(posted)
    this.orders.push(order)
    await this.respond(route, order, 201)
  }

  /**
   * What `OrderService.processOrder` does to an incoming order: stamp it with an id and a
   * date and recalculate every total from the catalogue.
   */
  private process(order: ApiOrder): ApiOrder {
    const lineitems = order.lineitems.map((lineitem) => {
      const product = this.products.find((candidate) => candidate.id === lineitem.id)
      if (!product) {
        throw new Error(`Lineitem id ${lineitem.id} is not a valid product id`)
      }
      return { ...product, quantity: lineitem.quantity, total: product.price * lineitem.quantity }
    })
    return {
      id: `order-${this.orders.length + 1}`,
      date: new Date().toISOString(),
      lineitems,
      total: lineitems.reduce((total, lineitem) => total + lineitem.total, 0)
    }
  }

  /** The aggregation of `OrderService.getStatistics`, most ordered product first. */
  private statistics(): ApiOrderStatistics {
    const perProduct = new Map<string, ApiProductStatistics>()
    let overallRevenue = 0

    for (const order of this.orders) {
      overallRevenue += order.total
      for (const lineitem of order.lineitems) {
        const statistics = perProduct.get(lineitem.id) ?? {
          id: lineitem.id,
          name: lineitem.name,
          description: lineitem.description,
          orderedCount: 0,
          revenue: 0
        }
        statistics.orderedCount += lineitem.quantity
        statistics.revenue += lineitem.total
        perProduct.set(lineitem.id, statistics)
      }
    }

    return {
      orderCount: this.orders.length,
      overallRevenue,
      productStatistics: [...perProduct.values()].sort((a, b) => b.orderedCount - a.orderedCount)
    }
  }

  private respond(route: Route, body: unknown, status = 200): Promise<void> {
    return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
  }
}
