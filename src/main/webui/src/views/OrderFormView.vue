<template>
  <main class="grid grid-cols-12 gap-4">
    <div class="col-span-12 lg:col-span-7">
      <!-- The till runs on the tile grid; `ProductList` keeps the table layout around. -->
      <ProductGrid />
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
import CartDisplay from '@/components/CartDisplay.vue'
import PaymentDisplay from '@/components/PaymentDisplay.vue'
import OrderDisplay from '@/components/OrderDisplay.vue'
</script>
