import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import ProductList from '@/components/ProductList.vue'
import { usePosStore } from '@/stores/pos.store'
import { setNavigatorLanguage, storeConfig } from '@/__tests__/fixtures'

/**
 * What `GET /api/products` really answers, and the reason this spec does not use the
 * `lineItem` fixture: `products.json` holds products, so a line carries neither a
 * quantity nor a total until the store puts one there.
 */
const productsJson = [
  { id: 1, name: 'Bier', description: '0,5 l', price: 3.5 },
  { id: 2, name: 'Brezel', description: '', price: 1.5 }
]

const stubFetch = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({
      ok: true,
      statusText: 'OK',
      json: async () => (url === '/api/products' ? productsJson : [])
    }))
  )

const mountList = () => mount(ProductList)

type Wrapper = ReturnType<typeof mountList>

const DECREASE = 0
const INCREASE = 1

const rows = (wrapper: Wrapper) => wrapper.findAll('tbody tr')

/** Mounting kicks off `fetchProducts()`; the catalogue is only there once it answered. */
const mountCatalogue = async () => {
  const wrapper = mountList()
  await vi.waitFor(() => expect(rows(wrapper)).toHaveLength(productsJson.length))
  return wrapper
}

/**
 * Reka's spinner buttons react to a pointer press rather than to `click`, and they bind
 * those listeners a tick after mounting — the same dance `CartDisplay.spec` does.
 */
const press = async (wrapper: Wrapper, row: number, button: number) => {
  await nextTick()
  await rows(wrapper)
    [row].findAll('button')
    [button].trigger('pointerdown', { button: 0, pointerId: 1, pointerType: 'mouse' })
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }))
  await nextTick()
}

const spinnerValue = (wrapper: Wrapper, row: number) =>
  (rows(wrapper)[row].find('input').element as HTMLInputElement).value

describe('ProductList', () => {
  const originalLanguage = navigator.language

  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    storeConfig()
    setNavigatorLanguage('en-US')
    stubFetch()
    vi.spyOn(console, 'info').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    setNavigatorLanguage(originalLanguage)
  })

  it('lists the catalogue the API answered, with its prices', async () => {
    const wrapper = await mountCatalogue()

    expect(wrapper.text()).toContain('Bier')
    expect(wrapper.text()).toContain('0,5 l')
    expect(wrapper.text()).toContain('€3.50')
    expect(wrapper.findAll('thead th').map((header) => header.text())).toEqual([
      'Speisen und Getränke',
      'Preis',
      'Auswahl'
    ])
  })

  it('shows every product unselected, not with an empty spinner', async () => {
    const wrapper = await mountCatalogue()
    const store = usePosStore()

    expect(store.lineitems.map((item) => item.quantity)).toEqual([0, 0])
    expect(spinnerValue(wrapper, 0)).toBe('0')
  })

  it('counts a product up through the store', async () => {
    const wrapper = await mountCatalogue()
    const store = usePosStore()

    await press(wrapper, 0, INCREASE)
    await press(wrapper, 0, INCREASE)

    expect(store.lineitems[0].quantity).toBe(2)
    expect(store.lineitems[0].total).toBe(7)
    expect(store.cartLineItems.map((item) => item.name)).toEqual(['Bier'])
  })

  it('leaves a product at zero instead of counting it below', async () => {
    const wrapper = await mountCatalogue()
    const store = usePosStore()

    await press(wrapper, 0, DECREASE)

    expect(store.lineitems[0].quantity).toBe(0)
    expect(store.cartLineItems).toEqual([])
  })

  /**
   * The regression behind PRIVAT-937: `order()` reloads the catalogue, and the products it
   * answers carry no quantity. A spinner handed that `undefined` kept the quantity of the
   * order just sent while its field went blank, so the first tap of the next order landed
   * on 0 — on a till that is a product handed out and not charged for.
   */
  it('takes the next order straight after one was sent', async () => {
    const wrapper = await mountCatalogue()
    const store = usePosStore()

    await press(wrapper, 0, INCREASE)
    await press(wrapper, 0, INCREASE)
    store.order()
    await vi.waitFor(() => expect(store.lineitems[0].quantity).toBe(0))
    await nextTick()
    expect(spinnerValue(wrapper, 0)).toBe('0')

    await press(wrapper, 0, INCREASE)

    expect(store.lineitems[0].quantity).toBe(1)
    expect(store.cartLineItems.map((item) => [item.name, item.quantity])).toEqual([['Bier', 1]])
    expect(spinnerValue(wrapper, 0)).toBe('1')
  })
})
