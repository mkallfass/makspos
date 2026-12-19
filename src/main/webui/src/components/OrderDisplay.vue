<template>
  <AppCard>
    <template #content>
      <div class="grid grid-cols-12 gap-4">
        <div class="col-span-6 xl:col-span-3 col-start-1 xl:col-start-7">
          <AppButton
            :label="getLabel('order.cancel')"
            severity="secondary"
            class="w-full"
            @click="posStore.$reset()"
          />
        </div>
        <div class="col-span-6 xl:col-span-3">
          <AppButton :label="getLabel('order.order')" class="w-full" @click="posStore.order()" />
        </div>
      </div>
    </template>
  </AppCard>
</template>

<script lang="ts" setup>
import { usePosStore } from '@/stores/pos.store'
import { getLabel } from '@/utils'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'

const posStore = usePosStore()
</script>
