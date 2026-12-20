<template>
  <div class="grid grid-cols-2 gap-4">
    <AppButton
      :label="getLabel('order.cancel')"
      severity="secondary"
      class="w-full py-3 text-lg"
      @click="posStore.$reset()"
    />
    <AppButton
      :label="getLabel('order.order')"
      class="w-full py-3 text-lg"
      @click="posStore.order()"
    />
  </div>
</template>

<script lang="ts" setup>
import { usePosStore } from '@/stores/pos.store'
import { getLabel } from '@/utils'
import AppButton from '@/components/ui/AppButton.vue'

const posStore = usePosStore()
</script>
