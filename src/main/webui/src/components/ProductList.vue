<!--
  The product catalogue as a table: one row per product, with the same `QuantityInput`
  spinner the cart uses.

  The spinner is read-only towards the row — it reports a tap and `setQuantity` writes it,
  the way `CartDisplay` does. A `v-model` straight onto `row.quantity` would write past the
  store's clamping, and after an order it left the spinner holding the quantity just sent
  while the reloaded catalogue showed nothing, so the first tap on the next order went to
  the empty field instead of into the cart (PRIVAT-937).
-->
<template>
  <AppCard>
    <template #content>
      <AppTable :value="lineitems" :columns="columns">
        <template #cell-name="{ row }">
          <span class="font-medium">{{ row.name }}</span>
          <small class="ml-1 text-slate-500">{{ row.description }}</small>
        </template>
        <template #cell-price="{ row }">
          <span class="tabular-nums">{{ formatCurrency(row.price) }}</span>
        </template>
        <template #cell-quantity="{ row }">
          <div class="flex justify-center">
            <QuantityInput
              :model-value="row.quantity"
              :max="maxQuantity"
              :min="0"
              @update:model-value="posStore.setQuantity(row.id, $event)"
            />
          </div>
        </template>
      </AppTable>
    </template>
  </AppCard>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import type { LineItem } from '@/models/pos.model'
import { maxQuantity, usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import AppCard from '@/components/ui/AppCard.vue'
import AppTable, { type TableColumn } from '@/components/ui/AppTable.vue'
import QuantityInput from '@/components/ui/QuantityInput.vue'

const posStore = usePosStore()
const { lineitems } = storeToRefs(posStore)

const columns: TableColumn<LineItem>[] = [
  { field: 'name', header: String(getLabel('productlist.name')) },
  { field: 'price', header: String(getLabel('productlist.price')), align: 'right', width: '8rem' },
  {
    field: 'quantity',
    header: String(getLabel('productlist.selection')),
    align: 'center',
    width: '12rem'
  }
]

posStore.fetchProducts()
</script>
