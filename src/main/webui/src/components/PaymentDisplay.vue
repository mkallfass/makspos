<template>
  <AppCard>
    <template #title>{{ getLabel('payment.title') }}</template>
    <template #content>
      <div class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-4">
          <span class="text-xl font-bold">{{ getLabel('payment.payed') }}</span>
          <div class="w-44">
            <CurrencyInput v-model="posStore.givenAmount" :currency="getConfig().currency" />
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <AppButton
            v-for="p in getConfig().paymentPresets"
            :key="p"
            :label="formatCurrency(p)"
            rounded
            severity="secondary"
            class="w-full"
            @click="posStore.givenAmount = p"
          />
        </div>

        <div class="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
          <span class="text-xl font-bold">{{ getLabel('payment.change') }}</span>
          <span
            class="text-2xl font-bold tabular-nums"
            :class="returnAmount < 0 ? 'text-red-500' : 'text-emerald-600'"
          >
            {{ formatCurrency(returnAmount) }}
          </span>
        </div>
      </div>
    </template>
  </AppCard>
</template>

<script lang="ts" setup>
import { storeToRefs } from 'pinia'
import { usePosStore } from '@/stores/pos.store'
import { formatCurrency, getLabel } from '@/utils'
import { getConfig } from '@/config'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import CurrencyInput from '@/components/ui/CurrencyInput.vue'

const posStore = usePosStore()
const { returnAmount } = storeToRefs(posStore)
</script>
