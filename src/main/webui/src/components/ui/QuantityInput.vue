<!--
  Mengen-Eingabe der Produktliste, gebaut auf Reka UIs `NumberField` — das einzige
  Fremdbauteil, das die Ablösung von PrimeVue übrig lässt. Es bringt mit, was man von
  Hand nur schlecht nachbaut: Tastatursteuerung (Pfeile, Bild auf/ab, Pos1/Ende),
  Press-and-Hold auf den Spinner-Tasten, Clamping auf `min`/`max` und die passenden
  ARIA-Rollen.

  Die Tasten sind `size-11` (44 px) groß und das Eingabefeld `h-11` hoch — das
  Mindestmaß für Tap-Targets auf dem Tablet, auf dem die Kasse bedient wird.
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
 * Reka meldet ein geleertes Feld als `undefined`; der Store rechnet mit einer Zahl,
 * deshalb wird daraus hier wieder 0.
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
