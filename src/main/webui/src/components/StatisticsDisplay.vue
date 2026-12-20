<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-center text-2xl font-bold">{{ getLabel('statistics.title') }}</h1>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <AppCard>
        <template #content>
          <div class="text-sm font-medium text-slate-500">
            {{ getLabel('statistics.ordercount') }}
          </div>
          <div class="mt-1 text-3xl font-bold tabular-nums">{{ orderStatistics.orderCount }}</div>
        </template>
      </AppCard>
      <AppCard>
        <template #content>
          <div class="text-sm font-medium text-slate-500">
            {{ getLabel('statistics.overallrevenue') }}
          </div>
          <div class="mt-1 text-3xl font-bold tabular-nums">
            {{ formatCurrency(orderStatistics.overallRevenue) }}
          </div>
        </template>
      </AppCard>
    </div>

    <AppCard>
      <template #content>
        <AppTable :value="orderStatistics.productStatistics" :columns="columns">
          <template #cell-name="{ row }">
            <span class="font-medium">{{ row.name }}</span>
            <small class="ml-1 text-slate-500">{{ row.description }}</small>
          </template>
          <template #cell-orderedCount="{ row }">
            <span class="tabular-nums">{{ row.orderedCount }}</span>
          </template>
          <template #cell-revenue="{ row }">
            <span class="tabular-nums">{{ formatCurrency(row.revenue) }}</span>
          </template>
        </AppTable>
      </template>
    </AppCard>
  </div>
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
    align: 'right',
    width: '12rem'
  },
  {
    field: 'revenue',
    header: String(getLabel('statistics.revenue')),
    sortable: true,
    align: 'right',
    width: '12rem'
  }
]

posStore.fetchStatistics()
</script>
