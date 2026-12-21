import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { maxQuantity, usePosStore } from '@/stores/pos.store'
import type { OrderStatistics, Product } from '@/models/pos.model'
import { lineItem } from '@/__tests__/fixtures'

/** What `GET /api/products` answers: products, without a quantity and without a total. */
const products: Product[] = [
  { id: 1, name: 'Bier', description: '', price: 3.5 },
  { id: 2, name: 'Wurst', description: '', price: 2 },
  { id: 3, name: 'Brezel', description: '', price: 1.5 }
]

/** The catalogue the way the store holds it after a load: every line at zero. */
const catalogue = () => products.map((product) => lineItem(product))

/** One catalogue line with a quantity already tapped onto it. */
const picked = (index: number, quantity: number) => lineItem({ ...products[index], quantity })

const statistics: OrderStatistics = {
  orderCount: 2,
  overallRevenue: 12.5,
  productStatistics: [{ id: 1, name: 'Bier', description: '', orderedCount: 3, revenue: 10.5 }]
}

/** Minimal `fetch` double that answers the three endpoints the store talks to. */
const stubFetch = (payloads: Record<string, unknown> = {}) => {
  const fetchMock = vi.fn((...args: [url: string, init?: RequestInit]) =>
    Promise.resolve({
      ok: true,
      statusText: 'OK',
      json: async () => payloads[args[0]] ?? []
    })
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('pos store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.spyOn(console, 'info').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  describe('cartLineItems', () => {
    it('keeps only selected items and totals them up', () => {
      const store = usePosStore()
      store.lineitems = [picked(0, 2), picked(1, 0), picked(2, 3)]

      const cart = store.cartLineItems

      expect(cart.map((item) => item.name)).toEqual(['Bier', 'Brezel'])
      expect(cart.map((item) => item.total)).toEqual([7, 4.5])
      expect(store.total).toBe(11.5)
    })

    it('drops a line without a quantity instead of producing a NaN total', () => {
      const store = usePosStore()
      store.lineitems = [lineItem({ ...products[0], quantity: undefined as unknown as number })]

      expect(store.cartLineItems).toEqual([])
      expect(store.total).toBe(0)
    })

    it('is empty and free of charge when nothing is selected', () => {
      const store = usePosStore()
      store.lineitems = catalogue()

      expect(store.cartLineItems).toEqual([])
      expect(store.total).toBe(0)
    })

    it('leaves the lines it reads untouched', () => {
      const store = usePosStore()
      store.lineitems = [lineItem({ ...products[0], quantity: 2, total: 0 })]

      expect(store.cartLineItems).toHaveLength(1)
      // Repairing the line is `setQuantity`'s job; reading the cart writes nothing.
      expect(store.lineitems[0].total).toBe(0)
      // And the cart is worth what its lines hold, not what their stored totals say.
      expect(store.total).toBe(7)
    })
  })

  describe('total', () => {
    it('follows a quantity without the cart having to be read first', () => {
      const store = usePosStore()
      store.lineitems = catalogue()
      expect(store.total).toBe(0)

      store.setQuantity(1, 1)
      expect(store.total).toBe(3.5)

      store.setQuantity(1, 4)
      expect(store.total).toBe(14)
    })
  })

  describe('setQuantity', () => {
    const stocked = () => {
      const store = usePosStore()
      store.lineitems = catalogue()
      return store
    }

    it('sets the quantity of one product and its line total', () => {
      const store = stocked()

      store.setQuantity(2, 3)

      expect(store.lineitems[1]).toMatchObject({ name: 'Wurst', quantity: 3, total: 6 })
      expect(store.cartLineItems.map((item) => item.name)).toEqual(['Wurst'])
    })

    it('clamps to whole numbers between zero and the ceiling', () => {
      const store = stocked()

      store.setQuantity(1, -4)
      expect(store.lineitems[0].quantity).toBe(0)

      store.setQuantity(1, maxQuantity + 10)
      expect(store.lineitems[0].quantity).toBe(maxQuantity)

      store.setQuantity(1, 2.7)
      expect(store.lineitems[0].quantity).toBe(2)

      store.setQuantity(1, Number.NaN)
      expect(store.lineitems[0].quantity).toBe(0)
    })

    it('ignores a product that is not in the catalogue', () => {
      const store = stocked()

      store.setQuantity(99, 5)

      expect(store.cartLineItems).toEqual([])
    })
  })

  describe('removeFromCart', () => {
    it('takes the line out of the cart and off the total', () => {
      const store = usePosStore()
      store.lineitems = [picked(0, 2), picked(2, 3)]

      store.removeFromCart(products[0].id)

      expect(store.cartLineItems.map((item) => item.name)).toEqual(['Brezel'])
      expect(store.total).toBe(4.5)
      // The product stays in the catalogue, only its quantity is gone.
      expect(store.lineitems).toHaveLength(2)
    })
  })

  describe('returnAmount', () => {
    const cartWorth = (store: ReturnType<typeof usePosStore>, total: number) => {
      store.lineitems = [lineItem({ ...products[0], price: total, quantity: 1 })]
    }

    it('is zero as long as nothing has been paid', () => {
      const store = usePosStore()
      cartWorth(store, 11.5)

      expect(store.returnAmount).toBe(0)
    })

    it('is the change owed to the customer', () => {
      const store = usePosStore()
      cartWorth(store, 11.5)
      store.givenAmount = 20

      expect(store.returnAmount).toBe(8.5)
    })

    it('goes negative when the customer paid too little', () => {
      const store = usePosStore()
      cartWorth(store, 11.5)
      store.givenAmount = 10

      expect(store.returnAmount).toBe(-1.5)
    })
  })

  describe('fetchProducts', () => {
    it('fills the line items from the API', async () => {
      stubFetch({ '/api/products': products })
      const store = usePosStore()

      store.fetchProducts()

      await vi.waitFor(() => expect(store.lineitems).toHaveLength(3))
      expect(store.lineitems.map((item) => item.name)).toEqual(['Bier', 'Wurst', 'Brezel'])
    })

    it('keeps the previous line items when the API fails', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({ ok: false, statusText: 'Internal Server Error' })
      )
      const store = usePosStore()
      store.lineitems = [lineItem(products[0])]

      store.fetchProducts()

      await vi.waitFor(() => expect(error).toHaveBeenCalled())
      expect(store.lineitems).toHaveLength(1)
    })
  })

  describe('fetchStatistics', () => {
    it('fills the order statistics from the API', async () => {
      stubFetch({ '/api/orders/statistics': statistics })
      const store = usePosStore()

      store.fetchStatistics()

      await vi.waitFor(() => expect(store.orderStatistics.orderCount).toBe(2))
      expect(store.orderStatistics.overallRevenue).toBe(12.5)
      expect(store.orderStatistics.productStatistics).toHaveLength(1)
    })
  })

  describe('order', () => {
    it('posts only the selected items with their total and resets the cart', async () => {
      const fetchMock = stubFetch({ '/api/products': [] })
      const store = usePosStore()
      store.lineitems = [picked(0, 2), picked(1, 0)]
      store.givenAmount = 20

      store.order()

      const post = fetchMock.mock.calls.find(([url]) => url === '/api/orders')
      expect(post).toBeDefined()
      const body = JSON.parse(post![1]!.body as string)
      expect(body.lineitems).toHaveLength(1)
      expect(body.lineitems[0]).toMatchObject({ name: 'Bier', quantity: 2, total: 7 })
      expect(body.total).toBe(7)

      expect(store.givenAmount).toBe(0)
      // The reload is what empties the cart, and the total goes with it.
      await vi.waitFor(() => expect(store.lineitems).toEqual([]))
      expect(store.total).toBe(0)
    })
  })
})
