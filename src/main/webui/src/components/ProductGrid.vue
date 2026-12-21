<!--
  The product catalogue as a tile grid — the layout a till is operated with: one tile per
  product, a tap anywhere on the tile adds one, the current quantity sits on the tile as a
  badge. That replaces the table row plus 44 px plus-button per product, which on the tablet
  meant aiming at a small target thirteen times in a row.

  Corrections stay possible without leaving the grid: pressing and holding a tile (or a
  right-click / context tap) swaps it for the `QuantityInput` spinner, so a mistap can be
  counted back down or typed over. A tap outside closes the spinner again.

  Neither the tile nor the spinner writes a quantity: both report the new one and leave the
  writing to `setQuantity` in the store, which clamps it and keeps the line total along with
  it. That is the same contract `ProductList` follows.

  `ProductList` holds the table layout for a till driven with a mouse and a keyboard. Which of
  the two the order form renders is the `productLayout` key in `<data>/config.properties`; this
  grid is what it falls back to.
-->
<template>
  <AppCard>
    <template #title>{{ getLabel('productlist.name') }}</template>
    <template #content>
      <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        <li v-for="item in lineitems" :key="item.id" class="relative">
          <div
            v-if="editedId === item.id"
            class="flex min-h-28 flex-col items-center justify-between gap-2 rounded-xl border-2 border-sky-500 bg-white p-3"
            @pointerdown.stop
          >
            <span class="line-clamp-2 text-center text-sm font-semibold">{{ item.name }}</span>
            <QuantityInput
              :model-value="quantityOf(item)"
              :max="maxQuantity"
              :min="0"
              @update:model-value="posStore.setQuantity(item.id, $event)"
            />
          </div>
          <button
            v-else
            type="button"
            class="flex min-h-28 w-full flex-col items-start justify-between gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="
              quantityOf(item) > 0
                ? 'border-sky-500 bg-sky-50 hover:bg-sky-100 active:bg-sky-200'
                : 'border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100'
            "
            :aria-label="tileLabel(item)"
            @click="tileTapped(item)"
            @pointerdown="holdStarted(item)"
            @pointerup="holdEnded"
            @pointerleave="holdEnded"
            @pointercancel="holdEnded"
            @contextmenu.prevent="edit(item)"
          >
            <span class="font-semibold">{{ item.name }}</span>
            <small v-if="item.description" class="text-slate-500">{{ item.description }}</small>
            <span class="mt-auto tabular-nums">{{ formatCurrency(item.price) }}</span>
          </button>
          <span
            v-if="quantityOf(item) > 0"
            aria-hidden="true"
            class="pointer-events-none absolute -top-2 -right-2 inline-flex size-8 items-center justify-center rounded-full bg-sky-600 text-sm font-bold text-white tabular-nums"
            >{{ quantityOf(item) }}</span
          >
        </li>
      </ul>
      <!-- Same placeholder `AppTable` shows while there is no data. -->
      <p v-if="lineitems.length === 0" class="py-6 text-center text-slate-400">&mdash;</p>
    </template>
  </AppCard>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { LineItem } from '@/models/pos.model'
import { maxQuantity, usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import AppCard from '@/components/ui/AppCard.vue'
import QuantityInput from '@/components/ui/QuantityInput.vue'

/** How long a tile has to be held before it turns into the spinner. */
const holdMillis = 500

const posStore = usePosStore()
const { lineitems } = storeToRefs(posStore)

posStore.fetchProducts()

const editedId = ref<number | null>(null)
let holdTimer: ReturnType<typeof setTimeout> | null = null
let heldLongEnough = false

/** `fetchProducts` starts every line at 0, so the fallback only guards a hand-made line. */
const quantityOf = (item: LineItem) => item.quantity ?? 0

const tileLabel = (item: LineItem) =>
  `${item.name}, ${formatCurrency(item.price)}, ${getLabel('productlist.selection')}: ${quantityOf(item)}`

const edit = (item: LineItem) => {
  cancelHoldTimer()
  editedId.value = item.id
}

const cancelHoldTimer = () => {
  if (holdTimer !== null) {
    clearTimeout(holdTimer)
    holdTimer = null
  }
}

const holdStarted = (item: LineItem) => {
  heldLongEnough = false
  cancelHoldTimer()
  holdTimer = setTimeout(() => {
    heldLongEnough = true
    edit(item)
  }, holdMillis)
}

const holdEnded = () => cancelHoldTimer()

/**
 * A tap counts the product up — unless it was the long press that just opened the spinner,
 * whose `click` still arrives afterwards.
 */
const tileTapped = (item: LineItem) => {
  if (heldLongEnough) {
    heldLongEnough = false
    return
  }
  posStore.setQuantity(item.id, quantityOf(item) + 1)
}

const closeEditor = () => {
  editedId.value = null
}

// The open spinner stops the event, so any pointer landing outside it closes the editor.
watch(editedId, (id) => {
  if (id === null) {
    document.removeEventListener('pointerdown', closeEditor)
  } else {
    document.addEventListener('pointerdown', closeEditor)
  }
})

onBeforeUnmount(() => {
  cancelHoldTimer()
  document.removeEventListener('pointerdown', closeEditor)
})
</script>
