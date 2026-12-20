<!--
  Tailwind replacement for `primevue/datatable` plus `primevue/column`. Covers the subset
  this app uses: columns with a header, optional per-column sorting, cell slots, a footer
  and an empty state. Deliberately left out because nothing uses them: filtering, paging,
  selection, virtualisation, column groups.

  A `cell-<field>` slot overrides the content of that column and receives the row as
  `row`; without a slot the raw value is printed. The `empty` slot replaces the single
  row shown while there is no data.

  The table draws no outer border: every table in this app sits inside an `AppCard`, and
  a second frame right inside the card's one read as a box in a box. The grid lines
  between cells stay — only the outermost edge is the card's job.

  The wrapper scrolls, horizontally and vertically. The cart sits in a narrow column, and
  four columns of amounts outgrow it before the viewport gets narrow enough for a layout
  switch; scrolling beats a clipped total. Vertically the wrapper only ever scrolls where
  something caps its height — it is a flex item of the card's content region, and a card
  free to grow leaves it at its full height, so every table outside the pinned cart column
  is laid out as before.

  Where it does scroll, the head and the foot stay: the column headers and a total row are
  what the rows underneath are read against, and a cart long enough to scroll is exactly
  when the total matters. That is also why the table is `border-separate` rather than
  `border-collapse`: a collapsed border belongs to the table and scrolls out from under a
  stuck row. Every divider is drawn by exactly one cell anyway — bottom, and right except
  in the last column — so separate borders look the same.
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
  <div class="min-h-0 flex-auto overflow-auto">
    <table class="w-full border-separate border-spacing-0 text-left">
      <thead class="sticky top-0 z-10">
        <tr class="bg-slate-50 text-slate-700">
          <th
            v-for="column in columns"
            :key="column.field"
            :aria-sort="ariaSort(column)"
            class="border-b border-slate-200 bg-slate-50 px-3 py-3 font-semibold whitespace-nowrap [&:not(:last-child)]:border-r"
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
        <tr v-for="(row, index) in rows" :key="index" class="odd:bg-white even:bg-slate-50/70">
          <td
            v-for="column in columns"
            :key="column.field"
            class="border-b border-slate-200 px-3 py-2 [&:not(:last-child)]:border-r"
            :class="alignClass(column)"
          >
            <slot :name="`cell-${column.field}`" :row="row">{{ fieldValue(row, column.field) }}</slot>
          </td>
        </tr>
        <tr v-if="rows.length === 0">
          <td
            :colspan="columns.length"
            class="border-b border-slate-200 px-3 py-6 text-center text-slate-400"
          >
            <slot name="empty">—</slot>
          </td>
        </tr>
      </tbody>
      <tfoot v-if="$slots.footer" class="sticky bottom-0 z-10">
        <slot name="footer" />
      </tfoot>
    </table>
  </div>
</template>
