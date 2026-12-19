<template>
  <AppTable :value="lineitems" :columns="columns">
    <template #cell-name="{ row }">
      {{ row.name }} <small>{{ row.description }}</small>
    </template>
    <template #cell-price="{ row }">{{ formatCurrency(row.price) }}</template>
    <template #cell-quantity="{ row }">
      <div class="flex justify-center flex-wrap">
        <div class="justify-center">
          <InputNumber
            v-model="row.quantity"
            :inputStyle="{ width: '3rem', 'text-align': 'center' }"
            :max="99"
            :min="0"
            buttonLayout="horizontal"
            showButtons
            @input="quantityChanged(row)"
          >
            <template #incrementbuttonicon>
              <span class="pi pi-plus" />
            </template>
            <template #decrementbuttonicon>
              <span class="pi pi-minus" />
            </template>
          </InputNumber>
        </div>
      </div>
    </template>
  </AppTable>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import type { LineItem } from '@/models/pos.model'
import { usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import AppTable, { type TableColumn } from '@/components/ui/AppTable.vue'

const posStore = usePosStore()
const { lineitems } = storeToRefs(posStore)

const columns: TableColumn<LineItem>[] = [
  { field: 'name', header: String(getLabel('productlist.name')) },
  { field: 'price', header: String(getLabel('productlist.price')), align: 'right' },
  { field: 'quantity', header: String(getLabel('productlist.selection')), align: 'center' }
]

posStore.fetchProducts()

const quantityChanged = (product: LineItem) => {
  console.log('Quantity of ' + JSON.stringify(product) + ' changed')
}
</script>
