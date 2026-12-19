<template>
  <div class="app-container">
    <AppToolbar>
      <template #center>
        <div class="font-bold text-xl">{{ getLabel('app.title') }}</div>
      </template>
      <template #end>
        <AppButton
          aria-controls="overlay_menu"
          aria-haspopup="true"
          type="button"
          @click="toggle"
        >
          <template #icon><span class="pi pi-bars" /></template>
        </AppButton>
        <Menu id="overlay_menu" ref="menu" :model="items" :popup="true" />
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
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import router from '@/router'
import { getLabel } from '@/utils'
import AppButton from '@/components/ui/AppButton.vue'
import AppToolbar from '@/components/ui/AppToolbar.vue'

const menu = ref()
const items = [
  {
    label: getLabel('app.menu.order'),
    icon: 'pi pi-pen-to-square',
    command: () => {
      router.push({ name: 'order-form' })
    }
  },
  {
    label: getLabel('app.menu.statistics'),
    icon: 'pi pi-chart-line',
    command: () => {
      router.push({ name: 'statistics' })
    }
  }
]

const toggle = (event: MouseEvent) => {
  menu.value.toggle(event)
}
</script>
