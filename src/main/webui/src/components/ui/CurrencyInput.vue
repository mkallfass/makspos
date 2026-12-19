<!--
  Betrags-Eingabe der Bezahl-Ansicht auf Reka UIs `NumberField`. Dieselbe Basis wie
  `QuantityInput`, nur ohne Spinner-Tasten: `formatOptions` übernimmt, was bei PrimeVue
  `mode="currency"` war — Währungssymbol, Nachkommastellen und die Frage, welche Zeichen
  sich überhaupt tippen lassen.

  Formatiert wird in der Sprache des Browsers, genau wie `formatCurrency()` in `utils.ts`.
-->
<script lang="ts" setup>
import { computed } from 'vue'
import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'

const props = defineProps<{ modelValue: number; currency: string }>()

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

/** Dieselbe Quelle wie `formatCurrency()`: die Spracheinstellung des Browsers. */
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
