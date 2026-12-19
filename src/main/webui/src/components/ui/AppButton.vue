<!--
  Tailwind-Ersatz für `primevue/button`. Deckt die hier genutzte Teilmenge ab: Beschriftung,
  die beiden Severities `primary`/`secondary`, runde Ecken und ein optionales Icon über den
  Slot `icon`. Bewusst nicht enthalten, weil nirgends verwendet: Loading-State, Outlined/Text/
  Link-Varianten, Badges, Ripple.

  `min-h-11` hält die Schaltfläche auf 44 px — das Mindestmaß für Tap-Targets auf dem Tablet,
  auf dem die Kasse bedient wird.
-->
<script lang="ts" setup>
withDefaults(
  defineProps<{
    label?: string
    severity?: 'primary' | 'secondary'
    rounded?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { label: undefined, severity: 'primary', rounded: false, type: 'button' }
)
</script>

<template>
  <button
    :type="type"
    class="inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    :class="[
      rounded ? 'rounded-full' : 'rounded-md',
      severity === 'secondary'
        ? 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:bg-slate-300'
        : 'bg-sky-600 text-white hover:bg-sky-700 active:bg-sky-800'
    ]"
  >
    <slot name="icon" />
    <span v-if="label">{{ label }}</span>
    <slot />
  </button>
</template>
