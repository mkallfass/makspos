<!--
  Tailwind-Ersatz für `primevue/card`. Deckt die hier genutzte Teilmenge ab: einen
  optionalen Titel und den Inhalt. Die weiteren Card-Slots von PrimeVue (header,
  subtitle, footer) werden im Projekt nicht verwendet und fehlen deshalb bewusst.
-->
<template>
  <div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 v-if="$slots.title" class="mb-3 text-xl font-bold">
      <slot name="title" />
    </h2>
    <slot name="content" />
  </div>
</template>
