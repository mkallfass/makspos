<!--
  Tailwind replacement for `primevue/toolbar`. Covers the subset this app uses: the three
  slots `start`, `center` and `end` in one row. The empty edges stay as placeholders so
  `center` keeps sitting in the middle even when only one side is filled.
-->
<template>
  <div
    class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-4 py-3"
  >
    <div class="flex items-center gap-2"><slot name="start" /></div>
    <div class="flex items-center gap-2"><slot name="center" /></div>
    <div class="flex items-center gap-2"><slot name="end" /></div>
  </div>
</template>
