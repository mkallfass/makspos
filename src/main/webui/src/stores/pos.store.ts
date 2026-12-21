import { defineStore } from 'pinia'
import type { LineItem, Order, OrderStatistics, Product } from '@/models/pos.model'

/** Ceiling for a single line — the same bound every quantity spinner in the app uses. */
export const maxQuantity = 99

interface State {
  lineitems: LineItem[]
  givenAmount: number
  orderStatistics: OrderStatistics
}

export const usePosStore = defineStore('posStore', {
  state: (): State =>
    ({
      lineitems: [] as LineItem[],
      // Without an initial value the currency field starts out blank instead of showing 0.
      givenAmount: 0,
      orderStatistics: {
        orderCount: 0,
        overallRevenue: 0,
        productStatistics: []
      } as OrderStatistics
    }) as State,
  getters: {
    /**
     * The cart: every catalogue line a quantity has been tapped onto. A plain read of the
     * state — a line's own total is written where its quantity is written, and a line
     * without a quantity is dropped here rather than normalised (`fetchProducts` starts
     * every line at zero since PRIVAT-937).
     */
    cartLineItems(state): LineItem[] {
      return state.lineitems.filter((item) => item.quantity > 0)
    },
    /**
     * What the cart is worth. A getter, so it is the sum of what the cart holds at the
     * moment it is read: it used to be a field that only the `cartLineItems` getter
     * updated, which left it stale for everyone who read the amount without rendering the
     * cart (PRIVAT-938). Summed from quantity and price rather than from the stored line
     * totals, so a line assembled past `setQuantity` cannot carry a stale value into the
     * amount the customer pays.
     */
    total(): number {
      return this.cartLineItems.reduce((sum, item) => sum + item.quantity * item.price, 0)
    },
    returnAmount(state): number {
      if (state.givenAmount > 0) {
        return state.givenAmount - this.total
      } else {
        return 0
      }
    }
  },
  actions: {
    /**
     * Sets the quantity of one product, clamped to whole numbers between 0 and
     * `maxQuantity`. A quantity of 0 is what keeps a product out of the cart, so this is
     * also how a line is dropped again — `removeFromCart` only names that intent.
     */
    setQuantity(id: number, quantity: number) {
      const item = this.lineitems.find((lineitem) => lineitem.id === id)
      if (!item) {
        return
      }
      item.quantity = Math.min(Math.max(Math.trunc(quantity) || 0, 0), maxQuantity)
      item.total = item.quantity * item.price
    },
    removeFromCart(id: number) {
      this.setQuantity(id, 0)
    },
    /**
     * Loads the catalogue. `GET /api/products` answers plain products — there is no
     * `quantity` and no `total` in `products.json` — while the store works with line
     * items, so every product starts at zero here. Leaving that to the components would
     * hand a spinner an `undefined` after every reload and lose the tap that follows it
     * (PRIVAT-937).
     */
    fetchProducts() {
      fetch('/api/products')
        .then((response) => {
          if (response.ok) {
            console.info('Got products successfully from API')
          } else {
            console.error('Could not get products from API: ' + response)
            throw new Error(response.statusText)
          }
          return response.json()
        })
        .then((json: Product[]) => {
          this.$patch({
            lineitems: json.map((product) => ({ ...product, quantity: 0, total: 0 }))
          })
        })
        .catch((error) => {
          console.error('Error loading products:', error)
          return error
        })
    },
    order() {
      // Serialised before the cart is cleared below, so the log shows what was sent.
      const body = JSON.stringify({ lineitems: this.cartLineItems, total: this.total } as Order)
      fetch('/api/orders', {
        method: 'POST',
        body,
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
          Accept: 'application/json; charset=UTF-8'
        }
      })
        .then((response) => {
          if (response.ok) {
            console.info('Order successfully posted to API: ' + body)
          } else {
            console.error('Could not post order to API: ' + response)
          }
        })
        .catch((error) => {
          console.error('Error while post order to API: ' + error)
        })
      this.$reset()
    },
    fetchStatistics() {
      fetch('/api/orders/statistics')
        .then((response) => {
          if (response.ok) {
            console.info('Got statistics successfully from API')
          } else {
            console.error('Could not get statistics from API: ' + response)
            throw new Error(response.statusText)
          }
          return response.json()
        })
        .then((json) => {
          this.$patch({ orderStatistics: json })
        })
        .catch((error) => {
          console.error('Error loading statistics:', error)
          return error
        })
    },
    /**
     * Clears the till. Reloading the catalogue is what empties the cart — the lines come
     * back at zero — and `total` follows the lines, so there is nothing else to reset
     * here. Zeroing the quantities on the spot would clear the screen before the reload
     * lands and invite a tap into that gap, which the reload would then overwrite
     * (PRIVAT-937).
     */
    $reset() {
      this.fetchProducts()
      this.givenAmount = 0
    }
  }
})
