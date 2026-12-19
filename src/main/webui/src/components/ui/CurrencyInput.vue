<!--
  Amount input of the payment panel, on Reka UI's `NumberField`. The same base as
  `QuantityInput`, only without spinner buttons: `formatOptions` takes over what used to
  be PrimeVue's `mode="currency"` — currency symbol, fraction digits and which characters
  can be typed at all.

  Formatted in the language of the browser, exactly like `formatCurrency()` in `utils.ts`.
-->
<script lang="ts" setup>
import { computed } from 'vue'
import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'

const props = defineProps<{ modelValue: number; currency: string }>()

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

/** The same source `formatCurrency()` uses: the language setting of the browser. */
const locale = computed(() => navigator.language)

const formatOptions = computed<Intl.NumberFormatOptions>(() => ({
  style: 'currency',
  currency: props.currency
}))

const update = (value: number | undefined) => emit('update:modelValue', value ?? 0)
</script>

<template>
  <NumberFieldRoot
    :model-value="modelValue"
    :format-options="formatOptions"
    :locale="locale"
    class="block w-full"
    @update:model-value="update"
  >
    <NumberFieldInput
      class="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-right text-xl focus-visible:outline-2 focus-visible:-outline-offset-2"
    />
  </NumberFieldRoot>
</template>
