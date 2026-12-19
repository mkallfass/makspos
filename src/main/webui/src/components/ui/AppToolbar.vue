<!--
  Tailwind-Ersatz für `primevue/toolbar`. Deckt die hier genutzte Teilmenge ab: die drei
  Slots `start`, `center` und `end` in einer Zeile. Die leeren Randbereiche bleiben als
  Platzhalter stehen, damit `center` auch dann mittig sitzt, wenn nur eine Seite belegt ist.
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
