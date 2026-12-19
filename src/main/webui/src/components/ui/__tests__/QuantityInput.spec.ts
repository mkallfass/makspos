import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import QuantityInput from '@/components/ui/QuantityInput.vue'

type Wrapper = ReturnType<typeof mount<typeof QuantityInput>>

/**
 * Reka binds the pointer listeners of the spinner buttons once the element reference is
 * resolved, which happens a tick after mounting — pressing earlier does nothing.
 */
const mountQuantity = async (modelValue: number, props: { min?: number; max?: number } = {}) => {
  const wrapper = mount(QuantityInput, { props: { modelValue, ...props } })
  await nextTick()
  return wrapper
}

const DECREASE = 0
const INCREASE = 1

/**
 * The spinner buttons react to a pointer press, not to `click`, and they keep counting
 * while the pointer stays down — the release ends that hold.
 */
const press = async (wrapper: Wrapper, index: number) => {
  await wrapper
    .findAll('button')
    [index].trigger('pointerdown', { button: 0, pointerId: 1, pointerType: 'mouse' })
  window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }))
  await nextTick()
}

const changes = (wrapper: Wrapper) => wrapper.emitted('update:modelValue')?.flat() ?? []

describe('QuantityInput', () => {
  it('shows the current quantity', async () => {
    const wrapper = await mountQuantity(3)
    expect(wrapper.find('input').element.value).toBe('3')
  })

  it('counts up and down with the spinner buttons', async () => {
    const wrapper = await mountQuantity(3)

    await press(wrapper, INCREASE)
    expect(changes(wrapper)).toEqual([4])

    await wrapper.setProps({ modelValue: 4 })
    await press(wrapper, DECREASE)
    expect(changes(wrapper)).toEqual([4, 3])
  })

  it('steps with the arrow keys as well', async () => {
    const wrapper = await mountQuantity(3)

    await wrapper.find('input').trigger('keydown', { key: 'ArrowUp' })

    expect(changes(wrapper)).toEqual([4])
  })

  it('disables the spinner at the default bounds of 0 and 99', async () => {
    const atMin = await mountQuantity(0)
    expect(atMin.findAll('button')[DECREASE].attributes('disabled')).toBeDefined()
    await press(atMin, DECREASE)
    expect(changes(atMin)).toEqual([])

    const atMax = await mountQuantity(99)
    expect(atMax.findAll('button')[INCREASE].attributes('disabled')).toBeDefined()
    await press(atMax, INCREASE)
    expect(changes(atMax)).toEqual([])
  })

  it('honours bounds given as props', async () => {
    const wrapper = await mountQuantity(5, { min: 5, max: 6 })

    await press(wrapper, DECREASE)
    expect(changes(wrapper)).toEqual([])

    await press(wrapper, INCREASE)
    expect(changes(wrapper)).toEqual([6])
  })

  it('reports an emptied field as 0, because the store expects a number', async () => {
    const wrapper = await mountQuantity(3)
    const input = wrapper.find('input')

    await input.setValue('')
    await input.trigger('blur')

    expect(changes(wrapper)).toEqual([0])
  })
})
