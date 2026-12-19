<!--
  Quantity input of the product list, built on Reka UI's `NumberField` — the one
  third-party part that replacing PrimeVue leaves behind. It brings what is hard to
  rebuild by hand: keyboard control (arrows, page up/down, home/end), press-and-hold on
  the spinner buttons, clamping to `min`/`max` and the matching ARIA roles.

  The buttons are `size-11` (44 px) and the field is `h-11` high — the minimum tap target
  on the tablet the till is operated on.
-->
<script lang="ts" setup>
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import IconMinus from '@/components/icons/IconMinus.vue'
import IconPlus from '@/components/icons/IconPlus.vue'

withDefaults(defineProps<{ modelValue: number; min?: number; max?: number }>(), {
  min: 0,
  max: 99
})

const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

/**
 * Reka reports an emptied field as `undefined`, while the store works with a number —
 * so it turns back into 0 here.
 */
const update = (value: number | undefined) => emit('update:modelValue', value ?? 0)
</script>

<template>
  <NumberFieldRoot
    :model-value="modelValue"
    :min="min"
    :max="max"
    class="inline-flex items-stretch overflow-hidden rounded-md border border-slate-300 bg-white"
    @update:model-value="update"
  >
    <NumberFieldDecrement
      class="flex size-11 items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
    >
      <IconMinus />
    </NumberFieldDecrement>
    <NumberFieldInput
      class="h-11 w-12 border-x border-slate-300 text-center tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-2"
    />
    <NumberFieldIncrement
      class="flex size-11 items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40"
    >
      <IconPlus />
    </NumberFieldIncrement>
  </NumberFieldRoot>
</template>
