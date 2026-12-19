import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import CurrencyInput from '@/components/ui/CurrencyInput.vue'
import { setNavigatorLanguage } from '@/__tests__/fixtures'

const mountCurrency = (modelValue: number, currency = 'EUR') =>
  mount(CurrencyInput, { props: { modelValue, currency } })

/**
 * `Intl.NumberFormat` separates amount and symbol with a non-breaking space; comparing
 * against a plain one keeps the expectations in these specs readable.
 */
const shownAmount = (wrapper: Wrapper) => wrapper.find('input').element.value.replace(/\s/gu, ' ')

type Wrapper = ReturnType<typeof mountCurrency>

const changes = (wrapper: Wrapper) => wrapper.emitted('update:modelValue')?.flat() ?? []

/** Reka commits a typed amount when the field loses focus. */
const type = async (wrapper: Wrapper, text: string) => {
  const input = wrapper.find('input')
  await input.setValue(text)
  await input.trigger('blur')
}

describe('CurrencyInput', () => {
  const originalLanguage = navigator.language

  beforeEach(() => setNavigatorLanguage('en-US'))

  afterEach(() => setNavigatorLanguage(originalLanguage))

  it('shows the amount formatted in the configured currency', () => {
    expect(shownAmount(mountCurrency(11.5))).toBe('€11.50')
  })

  it('follows the currency it is given', () => {
    expect(shownAmount(mountCurrency(11.5, 'CHF'))).toBe('CHF 11.50')
  })

  it('formats in the language of the browser, like formatCurrency does', () => {
    setNavigatorLanguage('de-DE')
    expect(shownAmount(mountCurrency(11.5))).toBe('11,50 €')
  })

  it('reports a typed amount as a number', async () => {
    const wrapper = mountCurrency(0)

    await type(wrapper, '20')

    expect(changes(wrapper)).toEqual([20])
  })

  it('reports an emptied field as 0, because the store expects a number', async () => {
    const wrapper = mountCurrency(20)

    await type(wrapper, '')

    expect(changes(wrapper)).toEqual([0])
  })
})
