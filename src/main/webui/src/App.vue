<template>
  <div class="flex min-h-screen flex-col gap-4 bg-slate-100 p-4">
    <AppToolbar>
      <template #center>
        <div class="text-xl font-bold">{{ getLabel('app.title') }}</div>
      </template>
      <template #end>
        <AppButton
          :label="getLabel('app.menu.order')"
          :severity="route.name === 'order-form' ? 'primary' : 'secondary'"
          @click="router.push({ name: 'order-form' })"
        >
          <template #icon><IconPencilSquare /></template>
        </AppButton>
        <AppButton
          :label="getLabel('app.menu.statistics')"
          :severity="route.name === 'statistics' ? 'primary' : 'secondary'"
          @click="router.push({ name: 'statistics' })"
        >
          <template #icon><IconChartLine /></template>
        </AppButton>
      </template>
    </AppToolbar>

    <div class="flex-1">
      <RouterView />
    </div>

    <AppToolbar>
      <template #center>
        <div class="text-sm text-slate-500">{{ getLabel('app.footer') }}</div>
      </template>
    </AppToolbar>
  </div>
</template>

<script lang="ts" setup>
import { RouterView, useRoute } from 'vue-router'
import router from '@/router'
import { getLabel } from '@/utils'
import AppButton from '@/components/ui/AppButton.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import IconChartLine from '@/components/icons/IconChartLine.vue'
import IconPencilSquare from '@/components/icons/IconPencilSquare.vue'

const route = useRoute()
</script>
