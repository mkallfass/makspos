<template>
  <div class="app-container">
    <AppToolbar>
      <template #center>
        <div class="font-bold text-xl">{{ getLabel('app.title') }}</div>
      </template>
      <template #end>
        <AppButton
          :label="getLabel('app.menu.order')"
          severity="secondary"
          @click="router.push({ name: 'order-form' })"
        >
          <template #icon><IconPencilSquare /></template>
        </AppButton>
        <AppButton
          :label="getLabel('app.menu.statistics')"
          severity="secondary"
          @click="router.push({ name: 'statistics' })"
        >
          <template #icon><IconChartLine /></template>
        </AppButton>
      </template>
    </AppToolbar>

    <!-- Content -->
    <div>
      <RouterView />
    </div>

    <!-- Footer -->
    <AppToolbar>
      <template #center>
        <div>{{ getLabel('app.footer') }}</div>
      </template>
    </AppToolbar>
  </div>
</template>

<script lang="ts" setup>
import { RouterView } from 'vue-router'
import router from '@/router'
import { getLabel } from '@/utils'
import AppButton from '@/components/ui/AppButton.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'
import IconChartLine from '@/components/icons/IconChartLine.vue'
import IconPencilSquare from '@/components/icons/IconPencilSquare.vue'
</script>
