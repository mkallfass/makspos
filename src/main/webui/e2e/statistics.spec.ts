/**
 * What the statistics screen makes of a shift: the orders taken on the till show up there,
 * counted, summed and ranked.
 */
import { expect, test } from './support/test'
import { money } from './support/pages'

test.describe('order statistics', () => {
  test('starts at nothing sold', async ({ orderPage }) => {
    const statistics = await orderPage.openStatistics()

    await expect(statistics.orderCount).toHaveText('0')
    await expect(statistics.overallRevenue).toHaveText(money(0))
    await expect(statistics.products).toHaveText(['—'])
  })

  test('counts the orders taken and ranks the products', async ({ orderPage, page }) => {
    await orderPage.add('Hot Dog', 2)
    await orderPage.add('Coffee')
    await orderPage.placeOrder()

    // The till is reopened between the two orders: tapping straight on would run into the
    // swallowed first tap that `order.spec.ts` pins, and this spec is about the totals.
    await page.reload()
    await orderPage.add('Beer', 2)
    await orderPage.add('Hot Dog')
    await orderPage.placeOrder()

    const statistics = await orderPage.openStatistics()

    await expect(statistics.orderCount).toHaveText('2')
    await expect(statistics.overallRevenue).toHaveText(money(20.5))
    // Most ordered product first, the way `OrderService.getStatistics` sorts them.
    await expect(statistics.products).toHaveText([/Hot Dog/, /Beer/, /Coffee/])
    await expect(statistics.productRow('Hot Dog')).toContainText(money(12))
    await expect(statistics.productRow('Beer')).toContainText(money(7))
    await expect(statistics.productRow('Coffee')).toContainText(money(1.5))
  })

  test('picks up an order placed after it was opened', async ({ orderPage }) => {
    const statistics = await orderPage.openStatistics()
    await expect(statistics.orderCount).toHaveText('0')

    const till = await statistics.openOrderForm()
    await till.add('Coffee', 3)
    await till.placeOrder()

    const afterwards = await till.openStatistics()
    await expect(afterwards.orderCount).toHaveText('1')
    await expect(afterwards.overallRevenue).toHaveText(money(4.5))
  })
})
