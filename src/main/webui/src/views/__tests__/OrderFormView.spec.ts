/**
 * The order screen is a layout, so what is worth pinning down is the layout contract that
 * keeps the cart, the payment panel and the order button on screen while the catalogue
 * scrolls. Each of these classes is load-bearing and silently removable: without
 * `lg:self-start` the grid stretches the column and `sticky` never moves it, without the
 * cap the pinned column grows past the screen and hides the order button, and without
 * `min-h-0` / `shrink-0` the wrong block gives way when the cart gets long.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import OrderFormView from '@/views/OrderFormView.vue'
import CartDisplay from '@/components/CartDisplay.vue'
import PaymentDisplay from '@/components/PaymentDisplay.vue'
import OrderDisplay from '@/components/OrderDisplay.vue'
import { storeConfig } from '@/__tests__/fixtures'

describe('OrderFormView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    sessionStorage.clear()
    storeConfig()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })))
  })

  it('pins the cart column to the viewport from the large breakpoint on', () => {
    const column = mount(OrderFormView).get('main > div:nth-child(2)')

    expect(column.classes()).toEqual(
      expect.arrayContaining([
        'lg:sticky',
        'lg:top-4',
        'lg:self-start',
        'lg:max-h-[calc(100dvh-2rem)]'
      ])
    )
  })

  it('lets the cart give way and keeps payment and the order actions at full height', () => {
    const wrapper = mount(OrderFormView)

    expect(wrapper.getComponent(CartDisplay).classes()).toContain('min-h-0')
    expect(wrapper.getComponent(PaymentDisplay).classes()).toContain('shrink-0')
    expect(wrapper.getComponent(OrderDisplay).classes()).toContain('shrink-0')
  })

  it('scrolls the cart lines inside the card and leaves head and total standing', () => {
    const cart = mount(OrderFormView).getComponent(CartDisplay)

    // The card's content region gives the table a height to scroll within.
    expect(cart.get('h2 + div').classes()).toEqual(
      expect.arrayContaining(['flex', 'min-h-0', 'flex-auto'])
    )
    expect(cart.get('h2 + div > div').classes()).toEqual(
      expect.arrayContaining(['min-h-0', 'flex-auto', 'overflow-auto'])
    )
    expect(cart.get('thead').classes()).toEqual(expect.arrayContaining(['sticky', 'top-0']))
    expect(cart.get('tfoot').classes()).toEqual(expect.arrayContaining(['sticky', 'bottom-0']))
  })
})
