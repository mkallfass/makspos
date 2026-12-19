<!--
  Tailwind replacement for `primevue/card`. Covers the subset this app uses: an optional
  title and the content. PrimeVue's other card slots (header, subtitle, footer) are used
  nowhere in the project and are deliberately missing.
-->
<template>
  <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 v-if="$slots.title" class="mb-3 text-xl font-bold">
      <slot name="title" />
    </h2>
    <slot name="content" />
  </div>
</template>
