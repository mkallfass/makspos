import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import CartDisplay from '@/components/CartDisplay.vue'
import { usePosStore } from '@/stores/pos.store'
import { lineItem, setNavigatorLanguage, storeConfig } from '@/__tests__/fixtures'

const mountCart = () => mount(CartDisplay)

type Wrapper = ReturnType<typeof mountCart>

const DECREASE = 0
const INCREASE = 1

const rows = (wrapper: Wrapper) => wrapper.findAll('tbody tr')

const removeButtons = (wrapper: Wrapper) => wrapper.findAll('[aria-label^="Entfernen"]')

/**
 * Reka's spinner buttons react to a pointer press rather than to `click`, and they bind
 * those listeners a tick after mounting — the same dance `QuantityInput.spec` does.
 */
const press = async (wrapper: Wrapper, row: number, button: number) => {
  await nextTick()
  await rows(wrapper)
    [row].findAll('button')
    [button].trigger('pointerdown', { button: 0, pointerId: 1, pointerType: 'mouse' })
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }))
  await nextTick()
}

describe('CartDisplay', () => {
  const originalLanguage = navigator.language

  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    storeConfig()
    setNavigatorLanguage('en-US')
  })

  afterEach(() => setNavigatorLanguage(originalLanguage))

  it('lists only the selected items with their line and cart totals', () => {
    const store = usePosStore()
    store.lineitems = [
      lineItem({ id: 1, name: 'Bier', price: 3.5, quantity: 2 }),
      lineItem({ id: 2, name: 'Wurst', price: 2, quantity: 0 }),
      lineItem({ id: 3, name: 'Brezel', price: 1.5, quantity: 3 })
    ]

    const text = mountCart().text()

    expect(text).toContain('Bier')
    expect(text).toContain('Brezel')
    expect(text).not.toContain('Wurst')
    // 2 × 3.50 and 3 × 1.50, summing to 11.50
    expect(text).toContain('€7.00')
    expect(text).toContain('€4.50')
    expect(text).toContain('€11.50')
  })

  it('uses the configured labels for the card title and the column headers', () => {
    const wrapper = mountCart()

    expect(wrapper.text()).toContain('Bestellung')
    expect(wrapper.findAll('thead th').map((header) => header.text())).toEqual([
      'Menge',
      'Artikel',
      'Preis',
      'Summe',
      // The column holding the remove buttons carries no caption.
      ''
    ])
  })

  it('puts the cart total into the table footer, not into a row', () => {
    const store = usePosStore()
    store.lineitems = [lineItem({ id: 1, name: 'Bier', price: 3.5, quantity: 2 })]

    const wrapper = mountCart()

    expect(wrapper.findAll('tbody tr')).toHaveLength(1)
    expect(wrapper.findAll('tfoot td').map((cell) => cell.text())).toEqual(['Summe', '€7.00'])
  })

  it('offers no sorting — the cart keeps the order things were added in', () => {
    expect(mountCart().findAll('thead button')).toHaveLength(0)
  })

  describe('correcting a line', () => {
    const twoLines = () => {
      const store = usePosStore()
      store.lineitems = [
        lineItem({ id: 1, name: 'Bier', price: 3.5, quantity: 2 }),
        lineItem({ id: 3, name: 'Brezel', price: 1.5, quantity: 3 })
      ]
      return store
    }

    it('counts a line up and down right in the cart', async () => {
      const store = twoLines()
      const wrapper = mountCart()

      await press(wrapper, 0, DECREASE)
      expect(store.lineitems[0].quantity).toBe(1)

      await press(wrapper, 1, INCREASE)
      expect(store.lineitems[1].quantity).toBe(4)

      expect(wrapper.text()).toContain('€3.50')
      expect(wrapper.text()).toContain('€6.00')
      // 1 × 3.50 plus 4 × 1.50
      expect(store.total).toBe(9.5)
    })

    it('keeps a line at one, so it cannot vanish under the finger counting it down', async () => {
      const store = twoLines()
      store.lineitems[0].quantity = 1
      const wrapper = mountCart()

      await press(wrapper, 0, DECREASE)

      expect(store.lineitems[0].quantity).toBe(1)
      expect(rows(wrapper)).toHaveLength(2)
    })

    it('drops a line with its remove button', async () => {
      const store = twoLines()
      const wrapper = mountCart()

      await removeButtons(wrapper)[0].trigger('click')
      await nextTick()

      expect(store.lineitems[0].quantity).toBe(0)
      expect(wrapper.text()).not.toContain('Bier')
      expect(rows(wrapper)).toHaveLength(1)
      expect(store.total).toBe(4.5)
    })

    it('names the product in the remove button, which carries no caption of its own', () => {
      twoLines()
      const wrapper = mountCart()

      expect(removeButtons(wrapper).map((button) => button.attributes('aria-label'))).toEqual([
        'Entfernen: Bier',
        'Entfernen: Brezel'
      ])
      expect(removeButtons(wrapper)[0].text()).toBe('')
    })
  })
})
