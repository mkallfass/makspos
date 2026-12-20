<!--
  Tailwind replacement for `primevue/card`. Covers the subset this app uses: an optional
  title and the content. PrimeVue's other card slots (header, subtitle, footer) are used
  nowhere in the project and are deliberately missing.

  The card is the outer frame for everything inside it — tables in particular draw no
  border of their own, see `AppTable`.

  A card whose height is capped from the outside gives way inside its frame instead of
  spilling out of it: the title stays put and the content region takes the rest, scrolling
  if it has to. That is what the pinned cart column on the order screen relies on. The
  content region is a flex column so that content which can scroll on its own — `AppTable`
  does — gets a height to work with rather than a percentage of an auto-height parent,
  which resolves to no limit at all. A card that is free to grow — every other one — is
  laid out exactly as before: an unconstrained flex column has nothing to distribute.
-->
<template>
  <div
    class="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
  >
    <h2 v-if="$slots.title" class="mb-4 shrink-0 text-xl font-bold">
      <slot name="title" />
    </h2>
    <div class="flex min-h-0 flex-auto flex-col overflow-y-auto">
      <slot name="content" />
    </div>
  </div>
</template>
