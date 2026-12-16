import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import StatisticsDisplay from '@/components/StatisticsDisplay.vue'
import { usePosStore } from '@/stores/pos.store'
import { setNavigatorLanguage, storeConfig } from '@/__tests__/fixtures'
import type { ProductStatistics } from '@/models/pos.model'

const statistics = (overrides: Partial<ProductStatistics> & Pick<ProductStatistics, 'id'>) => ({
  name: `Product ${overrides.id}`,
  description: '',
  orderedCount: 0,
  revenue: 0,
  ...overrides
})

const mountStatistics = () => mount(StatisticsDisplay)

/** Liest die Werte einer Spalte in der Reihenfolge, in der die Tabelle sie rendert. */
const column = (wrapper: ReturnType<typeof mountStatistics>, index: number) =>
  wrapper.findAll('tbody tr').map((row) => row.findAll('td')[index].text())

describe('StatisticsDisplay', () => {
  const originalLanguage = navigator.language

  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    storeConfig({
      currency: 'EUR',
      paymentPresets: [],
      labels: {
        'statistics.title': 'Statistik',
        'statistics.ordercount': 'Bestellungen',
        'statistics.overallrevenue': 'Umsatz',
        'statistics.productname': 'Produkt',
        'statistics.orderedcount': 'Anzahl',
        'statistics.revenue': 'Erlös'
      }
    })
    setNavigatorLanguage('en-US')
    // fetchStatistics() läuft beim Mounten los; der Store wird im Test direkt gesetzt.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {}))
    )
  })

  afterEach(() => {
    setNavigatorLanguage(originalLanguage)
    vi.unstubAllGlobals()
  })

  const withStatistics = () => {
    const store = usePosStore()
    store.orderStatistics = {
      orderCount: 3,
      overallRevenue: 12.5,
      productStatistics: [
        statistics({ id: 1, name: 'Bier', orderedCount: 2, revenue: 7 }),
        statistics({ id: 2, name: 'Brezel', orderedCount: 5, revenue: 5.5 })
      ]
    }
  }

  it('shows the totals and every product row', () => {
    withStatistics()
    const text = mountStatistics().text()

    expect(text).toContain('Statistik')
    expect(text).toContain('Bestellungen')
    expect(text).toContain('€12.50')
    expect(text).toContain('Bier')
    expect(text).toContain('Brezel')
    expect(text).toContain('€7.00')
  })

  it('sorts a sortable column ascending, then descending, then back to the original order', async () => {
    withStatistics()
    const wrapper = mountStatistics()
    const sortByOrderedCount = () => wrapper.findAll('thead button')[0].trigger('click')

    expect(column(wrapper, 1)).toEqual(['2', '5'])

    await sortByOrderedCount()
    expect(column(wrapper, 1)).toEqual(['2', '5'])
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('ascending')

    await sortByOrderedCount()
    expect(column(wrapper, 1)).toEqual(['5', '2'])
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('descending')

    await sortByOrderedCount()
    expect(column(wrapper, 1)).toEqual(['2', '5'])
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('none')
  })

  it('does not offer sorting on the product name column', () => {
    withStatistics()
    const wrapper = mountStatistics()

    expect(wrapper.findAll('thead th')[0].attributes('aria-sort')).toBeUndefined()
    expect(wrapper.findAll('thead button')).toHaveLength(2)
  })
})
