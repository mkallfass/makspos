<template>
  <main class="grid grid-cols-12 gap-4">
    <div class="col-span-12 lg:col-span-7">
      <component :is="productCatalogue" />
    </div>
    <div class="col-span-12 flex flex-col gap-4 lg:col-span-5">
      <CartDisplay />
      <PaymentDisplay />
      <OrderDisplay />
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
