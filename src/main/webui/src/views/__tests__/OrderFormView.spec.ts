import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import OrderFormView from '@/views/OrderFormView.vue'
import ProductGrid from '@/components/ProductGrid.vue'
import ProductList from '@/components/ProductList.vue'
import { configJson, storeConfig } from '@/__tests__/fixtures'

/** The config as the API delivers it, with `productLayout` set to whatever the case needs. */
const config = (productLayout: unknown) => ({ ...configJson, productLayout })

/** The same config with the key missing altogether, as a file written before the grid existed. */
const configWithoutLayout = () => {
  const withoutLayout: Record<string, unknown> = { ...configJson }
  delete withoutLayout.productLayout
  return withoutLayout
}

const mountView = async () => {
  const wrapper = mount(OrderFormView)
  await flushPromises()
  return wrapper
}

describe('OrderFormView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    // Both catalogues ask the store for the products as soon as they are mounted.
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve([]) }))
  })

  afterEach(() => vi.unstubAllGlobals())

  it('shows the tile grid when the config asks for it', async () => {
    storeConfig(config('grid'))
    const wrapper = await mountView()

    expect(wrapper.findComponent(ProductGrid).exists()).toBe(true)
    expect(wrapper.findComponent(ProductList).exists()).toBe(false)
  })

  it('shows the table when the config asks for it', async () => {
    storeConfig(config('list'))
    const wrapper = await mountView()

    expect(wrapper.findComponent(ProductList).exists()).toBe(true)
    expect(wrapper.findComponent(ProductGrid).exists()).toBe(false)
  })

  it('falls back to the tile grid for a config without a layout', async () => {
    storeConfig(configWithoutLayout())
    const wrapper = await mountView()

    expect(wrapper.findComponent(ProductGrid).exists()).toBe(true)
    expect(wrapper.findComponent(ProductList).exists()).toBe(false)
  })

  it('falls back to the tile grid for a layout nobody implements', async () => {
    storeConfig(config('carousel'))
    const wrapper = await mountView()

    expect(wrapper.findComponent(ProductGrid).exists()).toBe(true)
    expect(wrapper.findComponent(ProductList).exists()).toBe(false)
  })
})
