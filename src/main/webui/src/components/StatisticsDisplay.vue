<template>
  <div class="text-center font-bold text-xl">
    <h1>{{ getLabel('statistics.title') }}</h1>
  </div>
  <AppCard>
    <template #content>
      <div class="grid grid-cols-12 gap-4 font-bold text-xl">
        <div class="col-span-6">{{ getLabel('statistics.ordercount') }}</div>
        <div class="col-span-6" style="text-align: right">{{ orderStatistics.orderCount }}</div>
      </div>
      <div class="grid grid-cols-12 gap-4 font-bold text-xl">
        <div class="col-span-6">{{ getLabel('statistics.overallrevenue') }}</div>
        <div class="col-span-6" style="text-align: right">
          {{ formatCurrency(orderStatistics.overallRevenue) }}
        </div>
      </div>
    </template>
  </AppCard>
  <AppTable :value="orderStatistics.productStatistics" :columns="columns">
    <template #cell-name="{ row }">
      {{ row.name }} <small>{{ row.description }}</small>
    </template>
    <template #cell-revenue="{ row }">{{ formatCurrency(row.revenue) }}</template>
  </AppTable>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import type { ProductStatistics } from '@/models/pos.model'
import AppCard from '@/components/ui/AppCard.vue'
import AppTable, { type TableColumn } from '@/components/ui/AppTable.vue'

const posStore = usePosStore()
const { orderStatistics } = storeToRefs(posStore)

const columns: TableColumn<ProductStatistics>[] = [
  { field: 'name', header: String(getLabel('statistics.productname')) },
  {
    field: 'orderedCount',
    header: String(getLabel('statistics.orderedcount')),
    sortable: true,
    align: 'right'
  },
  {
    field: 'revenue',
    header: String(getLabel('statistics.revenue')),
    sortable: true,
    align: 'right'
  }
]

posStore.fetchStatistics()
</script>
