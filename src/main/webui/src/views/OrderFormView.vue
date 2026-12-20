<!--
  The order screen: the catalogue on the left, the cart with payment and the order
  actions on the right.

  On a tablet the catalogue is far taller than the viewport, so from `lg` upwards the
  right column is pinned to the top of the screen while the catalogue scrolls past it.
  Without `lg:self-start` the column would be stretched to the row height and `sticky`
  would have nothing to move within.

  A pinned column that is taller than the screen hides its own bottom — the order button
  of all things — so the column is capped at the viewport (`lg:top-4` plus the page's
  `p-4` at the bottom makes the `2rem`) and the cart is the part that gives way:
  `min-h-0` lets it shrink and scroll its lines, `shrink-0` keeps payment and the order
  actions at their full height. Below `lg` the three blocks stack under the catalogue and
  the page scrolls as a whole.
-->
<template>
  <main class="grid grid-cols-12 gap-4">
    <div class="col-span-12 lg:col-span-7">
      <component :is="productCatalogue" />
    </div>
    <div
      class="col-span-12 flex flex-col gap-4 lg:sticky lg:top-4 lg:col-span-5 lg:max-h-[calc(100dvh-2rem)] lg:self-start"
    >
      <CartDisplay class="min-h-0" />
      <PaymentDisplay class="shrink-0" />
      <OrderDisplay class="shrink-0" />
    </div>
  </main>
</template>

<script lang="ts" setup>
import ProductGrid from '@/components/ProductGrid.vue'
import ProductList from '@/components/ProductList.vue'
import CartDisplay from '@/components/CartDisplay.vue'
import PaymentDisplay from '@/components/PaymentDisplay.vue'
import OrderDisplay from '@/components/OrderDisplay.vue'
import { getProductLayout } from '@/utils'

/**
 * `productLayout` in `<data>/config.properties` picks the catalogue: the tile grid the till
 * runs on, or the table for a POS driven with a mouse and a keyboard. The config is fetched
 * once before the app mounts and does not change while it runs, so the choice needs no
 * reactivity — it is made when the view is set up.
 */
const productCatalogue = getProductLayout() === 'list' ? ProductList : ProductGrid
</script>
