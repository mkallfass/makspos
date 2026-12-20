<!--
  Tailwind replacement for `primevue/card`. Covers the subset this app uses: an optional
  title and the content. PrimeVue's other card slots (header, subtitle, footer) are used
  nowhere in the project and are deliberately missing.

  The card is the outer frame for everything inside it — tables in particular draw no
  border of their own, see `AppTable`.
-->
<template>
  <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 v-if="$slots.title" class="mb-4 text-xl font-bold">
      <slot name="title" />
    </h2>
    <slot name="content" />
  </div>
</template>
