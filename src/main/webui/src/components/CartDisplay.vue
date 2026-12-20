<template>
  <AppCard>
    <template #title>{{ getLabel('cart.title') }}</template>
    <template #content>
      <AppTable :value="cartLineItems" :columns="columns">
        <template #cell-name="{ row }">
          <span class="font-medium">{{ row.name }}</span>
        </template>
        <template #cell-price="{ row }">
          <span class="tabular-nums">{{ formatCurrency(row.price) }}</span>
        </template>
        <template #cell-total="{ row }">
          <span class="tabular-nums">{{ formatCurrency(row.total) }}</span>
        </template>
        <template #footer>
          <tr class="bg-slate-50 text-xl font-bold">
            <td class="border-t-2 border-slate-300 px-4 py-3" colspan="2">
              {{ getLabel('cart.total') }}
            </td>
            <td class="border-t-2 border-slate-300 px-4 py-3 text-right tabular-nums" colspan="2">
              {{ formatCurrency(posStore.total) }}
            </td>
          </tr>
        </template>
      </AppTable>
    </template>
  </AppCard>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import type { LineItem } from '@/models/pos.model'
import AppCard from '@/components/ui/AppCard.vue'
import AppTable, { type TableColumn } from '@/components/ui/AppTable.vue'

const posStore = usePosStore()
const { cartLineItems } = storeToRefs(posStore)

const columns: TableColumn<LineItem>[] = [
  { field: 'quantity', header: String(getLabel('cart.quantity')), align: 'center' },
  { field: 'name', header: String(getLabel('cart.name')), width: '100%' },
  { field: 'price', header: String(getLabel('cart.price')), align: 'right' },
  { field: 'total', header: String(getLabel('cart.total')), align: 'right' }
]
</script>
