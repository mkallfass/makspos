/** The layouts the order form can show the product catalogue in; see `getProductLayout`. */
export const PRODUCT_LAYOUTS = ['grid', 'list'] as const

export type ProductLayout = (typeof PRODUCT_LAYOUTS)[number]

export interface Config {
  currency: string
  paymentPresets: number[]
  productLayout: ProductLayout
  labels: Map<string, string>
}
