import type { LineItem } from '@/models/pos.model'

/**
 * Shape of the JSON payload that `GET /api/config` returns and that the app keeps in
 * session storage: labels are a plain object there and only become a `Map` in `Config`.
 */
export const configJson = {
  currency: 'EUR',
  paymentPresets: [5, 10, 20],
  productLayout: 'grid',
  labels: {
    'cart.title': 'Bestellung',
    'cart.quantity': 'Menge',
    'cart.name': 'Artikel',
    'cart.price': 'Preis',
    'cart.total': 'Summe',
    'cart.remove': 'Entfernen',
    'productlist.name': 'Speisen und Getränke',
    'productlist.price': 'Preis',
    'productlist.selection': 'Auswahl',
    'payment.title': 'Bezahlung',
    'payment.payed': 'Bezahlt',
    'payment.change': 'Rückgeld'
  }
}

export const storeConfig = (config: unknown = configJson) =>
  sessionStorage.setItem('config', JSON.stringify(config))

/** Overrides `navigator.language`, which `formatCurrency` reads for locale-aware output. */
export const setNavigatorLanguage = (language: string) =>
  Object.defineProperty(window.navigator, 'language', { value: language, configurable: true })

/**
 * A catalogue line the way the store keeps it: the line total follows quantity and price,
 * which is the invariant `setQuantity` maintains. A case that needs a line total of its
 * own passes one.
 */
export const lineItem = ({
  total,
  ...overrides
}: Partial<LineItem> & Pick<LineItem, 'id'>): LineItem => {
  const line = {
    name: `Product ${overrides.id}`,
    description: '',
    price: 1,
    quantity: 0,
    ...overrides
  }
  return { ...line, total: total ?? line.quantity * line.price }
}
