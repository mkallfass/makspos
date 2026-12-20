<!--
  The product catalogue as a table, one row and one spinner per product. The order form uses
  `ProductGrid` instead — the tile grid is the faster layout for touch. This component is kept
  as the fallback for a till operated with a mouse or a keyboard; the choice between the two is
  wired up in `OrderFormView` and is not configurable yet.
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
              v-model="row.quantity"
              :max="99"
              :min="0"
              @update:model-value="quantityChanged(row)"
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
import { usePosStore } from '@/stores/pos.store'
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

const quantityChanged = (product: LineItem) => {
  console.log('Quantity of ' + JSON.stringify(product) + ' changed')
}
</script>
