<template>
  <AppCard>
    <template #title>
      <div class="bg-surface-50 dark:bg-surface-950 font-bold text-xl">
        {{ getLabel('cart.title') }}
      </div>
    </template>
    <template #content>
      <AppTable :value="cartLineItems" :columns="columns">
        <template #cell-price="{ row }">{{ formatCurrency(row.price) }}</template>
        <template #cell-total="{ row }">{{ formatCurrency(row.total) }}</template>
        <template #footer>
          <tr class="bg-slate-100 font-bold text-xl">
            <td class="border border-slate-200 px-3 py-3" colspan="2">
              {{ getLabel('cart.total') }}
            </td>
            <td class="border border-slate-200 px-3 py-3 text-right" colspan="2">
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
  { field: 'quantity', header: String(getLabel('cart.quantity')), width: '10%' },
  { field: 'name', header: String(getLabel('cart.name')), width: '70%' },
  { field: 'price', header: String(getLabel('cart.price')), width: '10%', align: 'right' },
  { field: 'total', header: String(getLabel('cart.total')), width: '10%', align: 'right' }
]
</script>
