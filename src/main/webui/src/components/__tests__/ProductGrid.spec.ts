import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ProductGrid from '@/components/ProductGrid.vue'
import { usePosStore } from '@/stores/pos.store'
import { setNavigatorLanguage, storeConfig } from '@/__tests__/fixtures'

/** What `GET /api/products` returns: products without a quantity. */
const products = [
  { id: 1, name: 'Bier', description: '0,4l', price: 3.5 },
  { id: 2, name: 'Brezel', description: '', price: 1.5 }
]

const mountGrid = async () => {
  const wrapper = mount(ProductGrid)
  await flushPromises()
  return wrapper
}

const tiles = (wrapper: Awaited<ReturnType<typeof mountGrid>>) => wrapper.findAll('li button')

describe('ProductGrid', () => {
  const originalLanguage = navigator.language

  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    storeConfig({
      currency: 'EUR',
      paymentPresets: [5],
      labels: { 'productlist.name': 'Speisen und Getränke', 'productlist.selection': 'Auswahl' }
    })
    setNavigatorLanguage('en-US')
    vi.stubGlobal(
      'fetch',
      // A fresh copy per call: the store keeps the objects it is handed and the tests mutate them.
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: () => Promise.resolve(structuredClone(products)) })
    )
  })

  afterEach(() => {
    setNavigatorLanguage(originalLanguage)
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shows one tile per product with its name, description and price', async () => {
    const wrapper = await mountGrid()

    expect(tiles(wrapper)).toHaveLength(2)
    expect(tiles(wrapper)[0].text()).toContain('Bier')
    expect(tiles(wrapper)[0].text()).toContain('0,4l')
    expect(tiles(wrapper)[0].text()).toContain('€3.50')
  })

  it('shows a placeholder while no product has arrived from the API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([]) }))
    const wrapper = await mountGrid()

    expect(tiles(wrapper)).toHaveLength(0)
    expect(wrapper.text()).toContain('—')
  })

  it('uses the configured label as the card title', async () => {
    expect((await mountGrid()).text()).toContain('Speisen und Getränke')
  })

  it('counts a product up on every tap anywhere on the tile', async () => {
    const wrapper = await mountGrid()
    const store = usePosStore()

    await tiles(wrapper)[0].trigger('click')
    await tiles(wrapper)[0].trigger('click')

    expect(store.lineitems[0].quantity).toBe(2)
    // The tap goes through `setQuantity`, so the line total and the cart total ride along
    // without the cart having to be rendered first.
    expect(store.lineitems[0].total).toBe(7)
    expect(store.total).toBe(7)
    // The untapped neighbour is a line of the catalogue too, standing at the zero
    // `fetchProducts` gives every product.
    expect(store.lineitems[1].quantity).toBe(0)
  })

  it('puts the current quantity on the tile as a badge', async () => {
    const wrapper = await mountGrid()

    expect(wrapper.find('li span[aria-hidden="true"]').exists()).toBe(false)

    await tiles(wrapper)[1].trigger('click')

    const badges = wrapper.findAll('li span[aria-hidden="true"]')
    expect(badges).toHaveLength(1)
    expect(badges[0].text()).toBe('1')
  })

  it('names product, price and current selection for screen readers', async () => {
    const wrapper = await mountGrid()

    await tiles(wrapper)[0].trigger('click')

    expect(tiles(wrapper)[0].attributes('aria-label')).toBe('Bier, €3.50, Auswahl: 1')
  })

  it('stops counting up at the maximum quantity', async () => {
    const wrapper = await mountGrid()
    const store = usePosStore()
    store.lineitems[0].quantity = 99

    await tiles(wrapper)[0].trigger('click')

    expect(store.lineitems[0].quantity).toBe(99)
  })

  it('swaps the tile for the spinner when it is held, without counting that press', async () => {
    vi.useFakeTimers()
    const wrapper = await mountGrid()
    const store = usePosStore()
    store.lineitems[0].quantity = 3

    await tiles(wrapper)[0].trigger('pointerdown')
    vi.advanceTimersByTime(500)
    await wrapper.vm.$nextTick()
    // The press ends in a click, which must not count the product up any further.
    await wrapper.findAll('li')[0].find('button, [role="spinbutton"]').trigger('click')

    expect(wrapper.find('input[role="spinbutton"]').exists()).toBe(true)
    expect(store.lineitems[0].quantity).toBe(3)
  })

  it('corrects the quantity through the spinner and closes it on a tap outside', async () => {
    vi.useFakeTimers()
    const wrapper = await mountGrid()
    const store = usePosStore()
    store.lineitems[0].quantity = 3

    await tiles(wrapper)[0].trigger('pointerdown')
    vi.advanceTimersByTime(500)
    await wrapper.vm.$nextTick()
    await wrapper.find('input[role="spinbutton"]').setValue('1')
    await wrapper.find('input[role="spinbutton"]').trigger('blur')

    expect(store.lineitems[0].quantity).toBe(1)

    document.dispatchEvent(new Event('pointerdown'))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('input[role="spinbutton"]').exists()).toBe(false)
  })

  it('does not count up a tap that was released before the hold was reached', async () => {
    vi.useFakeTimers()
    const wrapper = await mountGrid()
    const store = usePosStore()

    await tiles(wrapper)[0].trigger('pointerdown')
    vi.advanceTimersByTime(200)
    await tiles(wrapper)[0].trigger('pointerup')
    vi.advanceTimersByTime(500)
    await tiles(wrapper)[0].trigger('click')

    expect(wrapper.find('input[role="spinbutton"]').exists()).toBe(false)
    expect(store.lineitems[0].quantity).toBe(1)
  })
})
