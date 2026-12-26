<template>
  <div class="mx-auto w-full max-w-[1160px] pb-6">
    <RedeemWorkspace
      mode="embedded"
      :locale="appStore.locale"
      :api-base="redeemApiBase"
      :use-mock="useMock"
    />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../../stores/app'
import { usePageSeo } from '../../composables/usePageSeo'
import { RedeemWorkspace } from './redeem/core'

const { t } = useI18n()
const appStore = useAppStore()

const redeemApiBase = import.meta.env.VITE_REDEEM_API_BASE || '/redeem-api/v1'
// Default to sandbox mock until dl-redeem Go backend is online; set VITE_REDEEM_MOCK=0 for real API
const useMock = import.meta.env.VITE_REDEEM_MOCK !== '0'

usePageSeo({
  canonicalPath: () => '/redeem',
  title: () => t('orbit.nav.cardRedeem'),
})
</script>
