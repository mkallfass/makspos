<!--
  The cart: the lines picked so far, and the place to correct them. Each line carries the
  same `QuantityInput` spinner the product list uses plus a remove button, so a mistap is
  fixed where it shows up instead of hunting the product down in the catalogue again.

  The spinner stops at 1 instead of 0. A line counted down to zero leaves the cart at once
  — the cart is the list of products with a quantity — and would vanish from under the
  finger that is still tapping minus, with the next line sliding into that spot. Dropping a
  line is therefore the remove button's job, where it takes a deliberate tap on its own
  44 px target.

  `AppTable` keys every column by a field of the row, so the button column rides on `id`.
  It shows no header: a caption would be a fifth word in a narrow column, and the button's
  `aria-label` already names the product it drops.
-->
<template>
  <AppCard>
    <template #title>{{ getLabel('cart.title') }}</template>
    <template #content>
      <AppTable :value="cartLineItems" :columns="columns">
        <template #cell-quantity="{ row }">
          <div class="flex justify-center">
            <QuantityInput
              :model-value="row.quantity"
              :max="maxQuantity"
              :min="1"
              @update:model-value="quantityChanged(row, $event)"
            />
          </div>
        </template>
        <template #cell-name="{ row }">
          <span class="font-medium">{{ row.name }}</span>
        </template>
        <template #cell-price="{ row }">
          <span class="tabular-nums">{{ formatCurrency(row.price) }}</span>
        </template>
        <template #cell-total="{ row }">
          <span class="tabular-nums">{{ formatCurrency(row.total) }}</span>
        </template>
        <template #cell-id="{ row }">
          <div class="flex justify-center">
            <AppButton
              severity="danger"
              :aria-label="`${getLabel('cart.remove')}: ${row.name}`"
              @click="posStore.removeFromCart(row.id)"
            >
              <template #icon><IconTrash /></template>
            </AppButton>
          </div>
        </template>
        <template #footer>
          <tr class="bg-slate-50 text-xl font-bold">
            <td class="border-t-2 border-slate-300 px-4 py-3" colspan="2">
              {{ getLabel('cart.total') }}
            </td>
            <td class="border-t-2 border-slate-300 px-4 py-3 text-right tabular-nums" colspan="3">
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
import { maxQuantity, usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import type { LineItem } from '@/models/pos.model'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppTable, { type TableColumn } from '@/components/ui/AppTable.vue'
import IconTrash from '@/components/icons/IconTrash.vue'
import QuantityInput from '@/components/ui/QuantityInput.vue'

const posStore = usePosStore()
const { cartLineItems } = storeToRefs(posStore)

const columns: TableColumn<LineItem>[] = [
  {
    field: 'quantity',
    header: String(getLabel('cart.quantity')),
    align: 'center',
    width: '10rem'
  },
  { field: 'name', header: String(getLabel('cart.name')), width: '100%' },
  { field: 'price', header: String(getLabel('cart.price')), align: 'right' },
  { field: 'total', header: String(getLabel('cart.total')), align: 'right' },
  { field: 'id', header: '', align: 'center', width: '5rem' }
]

/**
 * An emptied field reaches us as 0 while the customer is still typing the new quantity.
 * The line keeps what it had until a real number arrives; emptying the field is not how a
 * line gets dropped.
 */
const quantityChanged = (row: LineItem, quantity: number) => {
  if (quantity < 1) {
    return
  }
  posStore.setQuantity(row.id, quantity)
}
</script>
