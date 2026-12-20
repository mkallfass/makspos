/**
 * Page objects for the two screens of the app. They hold the knowledge of where a value
 * sits in the markup so the specs can read like a till being operated.
 *
 * Locators are role-based wherever the app offers a name to go by — the quantity spinners
 * carry Reka's `Increase` / `Decrease` labels, the remove button its product name. Amounts
 * have no accessible name of their own: the cart total, the change and the statistics
 * tiles are each a label followed by its value, so they are picked up as the sibling of
 * the label. That is the one structural assumption in here, and it is kept to this file.
 */
import { expect, type Locator, type Page } from '@playwright/test'

/** The locale the tests run in; `formatCurrency()` formats in the browser's language. */
export const LOCALE = 'en-US'

/** An amount the way the app prints it, e.g. `9.5` as `€9.50`. */
export const money = (amount: number): string =>
  new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR' }).format(amount)

abstract class PosPage {
  protected constructor(protected readonly page: Page) {}

  /**
   * The card a heading belongs to: every div around the heading matches, the innermost of
   * them is the card, and the heading is a direct child of it.
   */
  protected card(title: string): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.page.getByRole('heading', { name: title, exact: true }) })
      .last()
  }

  /** The value next to a label — the two are siblings in every panel of the app. */
  protected valueNextTo(label: string, within: Locator | Page = this.page): Locator {
    return within.getByText(label, { exact: true }).locator('xpath=following-sibling::*[1]')
  }

  /** The statistics screen, reached through the toolbar like a user would. */
  async openStatistics(): Promise<StatisticsPage> {
    await this.page.getByRole('button', { name: 'Statistics' }).click()
    return new StatisticsPage(this.page)
  }
}

export class OrderPage extends PosPage {
  constructor(page: Page) {
    super(page)
  }

  async open(): Promise<void> {
    await this.page.goto('/')
  }

  /**
   * The product catalogue — the tile grid the order form shows by default, titled with
   * the `productlist.name` label. One list item per product, the tile itself a button.
   */
  get catalogue(): Locator {
    return this.card('Product').getByRole('list')
  }

  get cart(): Locator {
    return this.card('Cart')
  }

  get payment(): Locator {
    return this.card('Payment')
  }

  /** The total the cart sums up to, in the table's footer row. */
  get cartTotal(): Locator {
    return this.cart.locator('tfoot td').last()
  }

  /** What the customer gets back — negative while the amount given is not enough. */
  get change(): Locator {
    return this.valueNextTo('Change', this.payment)
  }

  /** The amount handed over, the field the payment presets write into. */
  get givenAmount(): Locator {
    return this.payment.getByRole('spinbutton')
  }

  /** The product's tile in the catalogue; its button carries name, price and selection. */
  catalogueTile(product: string): Locator {
    return this.catalogue.getByRole('listitem').filter({ hasText: product })
  }

  cartRow(product: string): Locator {
    return this.cart.getByRole('row').filter({ hasText: product })
  }

  /** Taps the product's tile, once per item — a tap anywhere on it counts one up. */
  async add(product: string, quantity = 1): Promise<void> {
    const tile = this.catalogueTile(product).getByRole('button')
    for (let i = 0; i < quantity; i++) {
      await tile.click()
    }
  }

  /** Counts a line of the cart back down; the spinner there stops at 1. */
  async countDown(product: string, by = 1): Promise<void> {
    const minus = this.cartRow(product).getByRole('button', { name: 'Decrease' })
    for (let i = 0; i < by; i++) {
      await minus.click()
    }
  }

  /** Drops a line from the cart — the only way to get it to zero. */
  async remove(product: string): Promise<void> {
    await this.cartRow(product)
      .getByRole('button', { name: `Remove: ${product}` })
      .click()
  }

  /** Pays with one of the preset amounts of the payment panel. */
  async payWith(amount: number): Promise<void> {
    await this.payment.getByRole('button', { name: money(amount), exact: true }).click()
  }

  /**
   * The order actions under the payment panel. `Order` is also the name of the toolbar
   * button leading here, so the pair is picked up by the `Cancel` next to it.
   */
  get actions(): Locator {
    return this.page
      .locator('div')
      .filter({ has: this.page.getByRole('button', { name: 'Cancel', exact: true }) })
      .last()
  }

  /** The placeholder row `AppTable` shows while the cart holds nothing. */
  get emptyCart(): Locator {
    return this.cart.getByRole('cell', { name: '—' })
  }

  async placeOrder(): Promise<void> {
    await this.actions.getByRole('button', { name: 'Order', exact: true }).click()
    await this.cartCleared()
  }

  async cancelOrder(): Promise<void> {
    await this.actions.getByRole('button', { name: 'Cancel', exact: true }).click()
    await this.cartCleared()
  }

  /**
   * Both order actions end in `$reset()`, which reloads the catalogue from the API — and
   * only that answer empties the cart, because the quantities live on the catalogue lines.
   * Until it lands, a tap would count up a line that is about to be replaced, so waiting
   * for the empty cart here keeps the next step of a spec from racing the reload.
   */
  private cartCleared(): Promise<void> {
    return expect(this.emptyCart).toBeVisible()
  }
}

export class StatisticsPage extends PosPage {
  constructor(page: Page) {
    super(page)
  }

  async open(): Promise<void> {
    await this.page.goto('/statistics')
  }

  get orderCount(): Locator {
    return this.valueNextTo('Order Count')
  }

  get overallRevenue(): Locator {
    return this.valueNextTo('Overall Revenue')
  }

  get products(): Locator {
    return this.page.getByRole('table').locator('tbody').getByRole('row')
  }

  productRow(product: string): Locator {
    return this.products.filter({ hasText: product })
  }

  /** Back to the till; the order screen is where the second `Order` button lives. */
  async openOrderForm(): Promise<OrderPage> {
    await this.page.getByRole('button', { name: 'Order', exact: true }).click()
    return new OrderPage(this.page)
  }
}
