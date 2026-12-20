/**
 * A till being operated: products tapped together, a mistap corrected, the amount handed
 * over and the order sent off.
 */
import { expect, test } from './support/test'
import { money } from './support/pages'

test.describe('taking an order', () => {
  test('sums up what was tapped together', async ({ orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.add('Coffee')

    await expect(orderPage.cartRow('Hot Dog').getByRole('spinbutton')).toHaveValue('2')
    await expect(orderPage.cartRow('Hot Dog')).toContainText(money(8))
    await expect(orderPage.cartRow('Coffee')).toContainText(money(1.5))
    await expect(orderPage.cartTotal).toHaveText(money(9.5))
  })

  test('counts a line back down in the cart', async ({ orderPage }) => {
    await orderPage.add('Hot Dog', 3)
    await orderPage.add('Coffee')
    await expect(orderPage.cartTotal).toHaveText(money(13.5))

    await orderPage.countDown('Hot Dog')

    await expect(orderPage.cartRow('Hot Dog').getByRole('spinbutton')).toHaveValue('2')
    await expect(orderPage.cartTotal).toHaveText(money(9.5))
  })

  test('drops a line that was tapped by mistake', async ({ orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.add('Beer')
    await expect(orderPage.cartTotal).toHaveText(money(11.5))

    await orderPage.remove('Beer')

    await expect(orderPage.cartRow('Beer')).toHaveCount(0)
    await expect(orderPage.cartTotal).toHaveText(money(8))
  })

  test('shows the change for the amount handed over', async ({ orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.add('Coffee')

    await orderPage.payWith(5)
    await expect(orderPage.change).toHaveText(money(-4.5))

    await orderPage.payWith(10)
    await expect(orderPage.change).toHaveText(money(0.5))
  })

  test('sends the order to the API and clears the till', async ({ api, orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.add('Coffee')
    await orderPage.payWith(10)

    await orderPage.placeOrder()

    await expect.poll(() => api.posted).toHaveLength(1)
    const [posted] = api.posted
    expect(posted.total).toBe(9.5)
    expect(
      posted.lineitems.map((lineitem) => [lineitem.id, lineitem.quantity, lineitem.total])
    ).toEqual([
      ['1001', 2, 8],
      ['2007', 1, 1.5]
    ])

    await expect(orderPage.cartTotal).toHaveText(money(0))
    await expect(orderPage.cartRow('Hot Dog')).toHaveCount(0)
    await expect(orderPage.givenAmount).toHaveValue(money(0))
  })

  /**
   * A shift is one order after the other, and `placeOrder()` reloads the catalogue from
   * the API — products without a quantity (see `data/products.json`). The store starts
   * them at zero for exactly this moment; before it did, the first tap after an order
   * landed on the quantity just sent and the product missed the cart (PRIVAT-937).
   */
  test('takes the next order straight after one was sent', async ({ orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.placeOrder()

    await orderPage.add('Hot Dog')

    await expect(orderPage.cartRow('Hot Dog').getByRole('spinbutton')).toHaveValue('1')
    await expect(orderPage.cartTotal).toHaveText(money(4))
  })

  test('throws the cart away without sending anything', async ({ api, orderPage }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.payWith(10)

    await orderPage.cancelOrder()

    await expect(orderPage.cartTotal).toHaveText(money(0))
    await expect(orderPage.givenAmount).toHaveValue(money(0))
    expect(api.posted).toHaveLength(0)
  })
})
