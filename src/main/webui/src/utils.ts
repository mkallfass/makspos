import { getConfig } from '@/config'
import { PRODUCT_LAYOUTS, type ProductLayout } from '@/models/config.model'

/** What a config without a usable `productLayout` falls back to: the till is a touch device. */
const DEFAULT_PRODUCT_LAYOUT: ProductLayout = 'grid'

/**
 * Which layout the order form renders the product catalogue in.
 *
 * The backend already falls back to the grid for a missing or unknown `productLayout`, so this
 * only has to cover a config that never arrived — an empty session storage leaves `getConfig`
 * with nothing to report.
 */
export const getProductLayout = (): ProductLayout => {
  const configured = getConfig().productLayout
  return PRODUCT_LAYOUTS.includes(configured) ? configured : DEFAULT_PRODUCT_LAYOUT
}

export const getLabel = (key: string) => {
  const config = getConfig()
  if (config.labels && config.labels.has(key)) {
    return config.labels.get(key)
  }
  return 'KEY ' + key + ' NOT AVAILABLE'
}

export const formatCurrency = (value: number) => {
  return value.toLocaleString(navigator.language, {
    style: 'currency',
    currency: getConfig().currency
  })
}
