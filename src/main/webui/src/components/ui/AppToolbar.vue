<!--
  Tailwind replacement for `primevue/toolbar`. Covers the subset this app uses: the three
  slots `start`, `center` and `end` in one row.

  The three columns are a grid rather than a flex row, because `justify-between` put the
  title wherever the other two slots left room — with an empty `start` slot it drifted off
  centre. `1fr auto 1fr` keeps `center` in the middle of the bar whatever the sides hold.
-->
<template>
  <div
    class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm"
  >
    <div class="flex items-center gap-2 justify-self-start"><slot name="start" /></div>
    <div class="flex items-center gap-2 justify-self-center"><slot name="center" /></div>
    <div class="flex items-center gap-2 justify-self-end"><slot name="end" /></div>
  </div>
</template>
