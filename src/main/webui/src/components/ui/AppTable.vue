<!--
  Tailwind replacement for `primevue/datatable` plus `primevue/column`. Covers the subset
  this app uses: columns with a header, optional per-column sorting, cell slots and a
  footer. Deliberately left out because nothing uses them: filtering, paging, selection,
  virtualisation, column groups.

  A `cell-<field>` slot overrides the content of that column and receives the row as
  `row`; without a slot the raw value is printed.
-->
<script lang="ts" setup generic="T extends object">
import { computed, ref } from 'vue'

export interface TableColumn<Row> {
  field: Extract<keyof Row, string>
  header: string
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  /** Column width as a CSS value, e.g. `10%`; without one the browser distributes it. */
  width?: string
}

const props = defineProps<{
  value: T[]
  columns: TableColumn<T>[]
}>()

type SortDirection = 'asc' | 'desc'

const sortField = ref<Extract<keyof T, string> | null>(null)
const sortDirection = ref<SortDirection>('asc')

/** Cycles through ascending, descending and unsorted, the way PrimeVue did. */
const toggleSort = (column: TableColumn<T>) => {
  if (!column.sortable) return
  if (sortField.value !== column.field) {
    sortField.value = column.field
    sortDirection.value = 'asc'
  } else if (sortDirection.value === 'asc') {
    sortDirection.value = 'desc'
  } else {
    sortField.value = null
  }
}

const compare = (a: unknown, b: unknown) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a ?? '').localeCompare(String(b ?? ''))
}

/**
 * `T extends object` does not allow indexing with a `string`. The columns are already
 * restricted to existing fields through `keyof T`, so the access is safe and only needs
 * bridging for TypeScript.
 */
const fieldValue = (row: T, field: string): unknown => (row as Record<string, unknown>)[field]

const rows = computed<T[]>(() => {
  const field = sortField.value
  if (!field) return props.value
  const factor = sortDirection.value === 'asc' ? 1 : -1
  return [...props.value].sort(
    (a, b) => compare(fieldValue(a, field), fieldValue(b, field)) * factor
  )
})

const alignClass = (column: TableColumn<T>) =>
  column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left'

const justifyClass = (column: TableColumn<T>) =>
  column.align === 'right' ? 'justify-end' : column.align === 'center' ? 'justify-center' : 'justify-start'

const ariaSort = (column: TableColumn<T>) => {
  if (!column.sortable) return undefined
  if (sortField.value !== column.field) return 'none'
  return sortDirection.value === 'asc' ? 'ascending' : 'descending'
}
</script>

<template>
  <table class="w-full border-collapse border border-slate-200 text-left">
    <thead>
      <tr class="bg-slate-100">
        <th
          v-for="column in columns"
          :key="column.field"
          :aria-sort="ariaSort(column)"
          class="border border-slate-200 px-3 py-3 font-semibold"
          :class="alignClass(column)"
          :style="column.width ? { width: column.width } : undefined"
        >
          <button
            v-if="column.sortable"
            type="button"
            class="inline-flex min-h-11 w-full items-center gap-1 focus-visible:outline-2"
            :class="justifyClass(column)"
            @click="toggleSort(column)"
          >
            {{ column.header }}
            <span aria-hidden="true" class="text-xs">
              {{ sortField !== column.field ? '↕' : sortDirection === 'asc' ? '↑' : '↓' }}
            </span>
          </button>
          <template v-else>{{ column.header }}</template>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(row, index) in rows" :key="index" class="odd:bg-white even:bg-slate-50">
        <td
          v-for="column in columns"
          :key="column.field"
          class="border border-slate-200 px-3 py-3"
          :class="alignClass(column)"
        >
          <slot :name="`cell-${column.field}`" :row="row">{{ fieldValue(row, column.field) }}</slot>
        </td>
      </tr>
    </tbody>
    <tfoot v-if="$slots.footer">
      <slot name="footer" />
    </tfoot>
  </table>
</template>
