<!--
  Tailwind replacement for `primevue/button`. Covers the subset this app uses: a label, the
  severities `primary`, `secondary` and `danger`, rounded corners and an optional icon
  through the `icon` slot. Deliberately left out because nothing uses them: loading state,
  outlined, text and link variants, badges, ripple.

  `min-h-11` keeps the button at 44 px — the minimum tap target on the tablet the till is
  operated on. `secondary` is outlined rather than filled: a filled grey disappeared
  against the page background once the order actions moved out of a card. `danger` is
  outlined for the same reason and only tints: it marks the one button per cart line that
  throws work away, and a wall of filled red next to every line would read as an error.
-->
<script lang="ts" setup>
withDefaults(
  defineProps<{
    label?: string
    severity?: 'primary' | 'secondary' | 'danger'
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
        ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100'
        : severity === 'danger'
          ? 'border border-rose-300 bg-white text-rose-700 hover:bg-rose-50 active:bg-rose-100'
          : 'bg-sky-600 text-white hover:bg-sky-700 active:bg-sky-800'
    ]"
  >
    <slot name="icon" />
    <span v-if="label">{{ label }}</span>
    <slot />
  </button>
</template>
