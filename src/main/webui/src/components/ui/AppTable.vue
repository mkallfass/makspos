<!--
  Tailwind-Ersatz für `primevue/datatable` + `primevue/column`. Deckt die im Projekt
  genutzte Teilmenge ab: Spalten mit Kopfzeile, optionaler Sortierung je Spalte,
  Zellen-Slots und eine Fußzeile. Bewusst nicht enthalten, weil nirgends verwendet:
  Filter, Paging, Selektion, Virtualisierung, Spaltengruppen.

  Spalteninhalte lassen sich über den Slot `cell-<field>` überschreiben, der die Zeile
  als `row` durchreicht; ohne Slot wird der Rohwert ausgegeben.
-->
<script lang="ts" setup generic="T extends object">
import { computed, ref } from 'vue'

export interface TableColumn<Row> {
  field: Extract<keyof Row, string>
  header: string
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  /** Spaltenbreite als CSS-Wert, z. B. `10%`; ohne Angabe teilt der Browser auf. */
  width?: string
}

const props = defineProps<{
  value: T[]
  columns: TableColumn<T>[]
}>()

type SortDirection = 'asc' | 'desc'

const sortField = ref<Extract<keyof T, string> | null>(null)
const sortDirection = ref<SortDirection>('asc')

/** Dreht wie PrimeVue durch aufsteigend → absteigend → unsortiert. */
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
 * `T extends object` lässt kein Indizieren mit einem `string` zu — die Spalten sind über
 * `keyof T` aber bereits auf vorhandene Felder eingeschränkt, deshalb ist der Zugriff hier
 * sicher und nur für TypeScript zu überbrücken.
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
