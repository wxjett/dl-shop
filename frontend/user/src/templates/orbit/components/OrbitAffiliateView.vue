<template>
  <div class="flex flex-col gap-5">
    <!-- Standalone Page Heading (No Personal Center chrome, no duplicate sidebar) -->
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div class="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--oc-pine)]">
          AFFILIATE PROGRAM
        </div>
        <h1 class="mt-0.5 text-[24px] font-bold tracking-[-0.025em] text-[var(--oc-ink)]">
          {{ t('personalCenter.affiliate.title') }}
        </h1>
        <p class="mt-1 text-[13px] text-[var(--oc-muted)]">
          {{ t('personalCenter.affiliate.subtitle') }}
        </p>
      </div>
      <span
        v-if="dashboard?.opened"
        class="oc-badge px-3 py-1 text-[12px]"
        :class="dashboard.status === 'disabled' ? 'oc-badge-amber' : 'oc-badge-pine'"
      >
        {{ dashboard.status === 'disabled' ? t('orbit.affiliate.statusDisabled') : t('orbit.affiliate.statusActive') }}
      </span>
    </div>

    <!-- Reseller sub-tenant guard -->
    <Alert v-if="appStore.isResellerTenant" :class="pageAlertToneClass('warning')">
      <AlertDescription>{{ t('personalCenter.affiliate.resellerUnavailable') }}</AlertDescription>
    </Alert>

    <template v-else>
      <Alert
        v-if="panelAlert"
        :variant="pageAlertVariant(panelAlert.level)"
        :class="pageAlertToneClass(panelAlert.level)"
      >
        <AlertDescription>{{ panelAlert.message }}</AlertDescription>
      </Alert>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="space-y-4">
        <div class="oc-bento h-40 animate-pulse bg-[var(--oc-muted-surface)]" />
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div v-for="i in 3" :key="i" class="oc-bento h-28 animate-pulse bg-[var(--oc-muted-surface)]" />
        </div>
      </div>

      <!-- Opened Affiliate Workspace -->
      <template v-else-if="dashboard?.opened">
        <Alert v-if="dashboard.status === 'disabled'" :class="pageAlertToneClass('warning')">
          <AlertDescription>{{ t('personalCenter.affiliate.disabledNotice') }}</AlertDescription>
        </Alert>

        <!-- Top Orbital Split Hero Card: Left = Promotion Link + Copy, Right = Merged Conversion Panel -->
        <section class="oc-vault p-5 md:p-6">
          <svg class="pointer-events-none absolute -right-7 -top-9 h-[240px] w-[240px] opacity-40" viewBox="0 0 260 260" fill="none" aria-hidden="true">
            <ellipse cx="130" cy="130" rx="112" ry="52" transform="rotate(-24 130 130)" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.2" />
            <ellipse cx="130" cy="130" rx="84" ry="38" transform="rotate(-24 130 130)" stroke="#34bf26" stroke-opacity="0.34" stroke-width="1.2" />
            <circle cx="196" cy="98" r="4" fill="#34bf26" />
          </svg>

          <div class="relative z-10 grid grid-cols-1 items-center gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.9fr)]">
            <!-- Left: Code & URL Copy Strip -->
            <div class="flex min-w-0 flex-col gap-3">
              <div>
                <span class="inline-flex items-center rounded-full bg-[var(--oc-volt-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--oc-pine)]">
                  {{ t('personalCenter.affiliate.affiliateCode') }}
                </span>
                <p class="mt-2 text-[13px] text-[var(--oc-vcard-muted)]">
                  {{ t('personalCenter.affiliate.subtitle') }}
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2.5 rounded-[14px] border border-[var(--oc-line)] bg-[color-mix(in_srgb,var(--oc-surface)_80%,transparent)] px-3 py-2.5">
                <span class="rounded-lg bg-[var(--oc-volt-soft)] px-2.5 py-1 font-mono text-[13px] font-bold text-[var(--oc-pine)]">
                  {{ dashboard.affiliate_code || '-' }}
                </span>
                <span class="min-w-[160px] flex-1 break-all font-mono text-[12.5px] text-[var(--oc-ink-2)]">
                  {{ promotionUrl }}
                </span>
                <button
                  type="button"
                  class="oc-btn oc-btn-volt oc-btn-sm"
                  @click="copyPromotionUrl"
                >
                  <Copy class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ t('personalCenter.affiliate.copyPromotionUrl') }}</span>
                </button>
              </div>
            </div>

            <!-- Right: Merged Conversion Rate + Clicks + Valid Orders (No duplicate Withdrawn!) -->
            <div class="flex flex-col gap-3 rounded-[16px] border border-[color-mix(in_srgb,var(--oc-vcard-ink)_9%,transparent)] bg-[color-mix(in_srgb,var(--oc-surface)_72%,transparent)] p-4 tabular-nums backdrop-blur-sm">
              <div class="flex items-baseline justify-between gap-2">
                <span class="text-xs font-semibold text-[var(--oc-vcard-muted)]">
                  {{ t('personalCenter.affiliate.conversionRate') }}
                </span>
                <strong class="text-[28px] font-extrabold leading-none tracking-[-0.04em] text-[var(--oc-pine)]">
                  {{ conversionRateText }}
                </strong>
              </div>
              <div class="h-[7px] w-full overflow-hidden rounded-full bg-[var(--oc-muted-surface)]">
                <div
                  class="h-full rounded-full bg-[var(--oc-volt)] transition-all duration-300"
                  :style="{ width: `${conversionRateProgress}%` }"
                />
              </div>
              <div class="grid grid-cols-2 gap-3 border-t border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] pt-2.5">
                <div class="flex flex-col gap-0.5">
                  <span class="text-[11.5px] text-[var(--oc-vcard-muted)]">{{ t('orbit.affiliate.totalClicks') }}</span>
                  <strong class="text-[16px] font-bold text-[var(--oc-vcard-ink)]">
                    {{ dashboard.click_count || 0 }}
                  </strong>
                </div>
                <div class="flex flex-col gap-0.5 border-l border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] pl-3">
                  <span class="text-[11.5px] text-[var(--oc-vcard-muted)]">{{ t('orbit.affiliate.validOrders') }}</span>
                  <strong class="text-[16px] font-bold text-[var(--oc-vcard-ink)]">
                    {{ dashboard.valid_order_count || 0 }}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3 Commission Metric Cards -->
        <section class="grid grid-cols-1 gap-3.5 tabular-nums md:grid-cols-3">
          <div class="oc-bento flex flex-col gap-2 p-4 md:p-5">
            <div class="flex items-center justify-between text-xs font-semibold text-[var(--oc-muted)]">
              <span>{{ t('personalCenter.affiliate.pendingCommission') }}</span>
              <span class="grid h-8 w-8 place-items-center rounded-[10px] bg-[var(--oc-amber-soft)] text-[var(--oc-amber)]">
                <Clock class="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div class="text-[22px] font-bold tracking-[-0.03em] text-[var(--oc-ink)]">
              {{ dashboard.pending_commission || '0.00' }}
            </div>
          </div>

          <div class="oc-bento flex flex-col gap-2 p-4 md:p-5">
            <div class="flex items-center justify-between text-xs font-semibold text-[var(--oc-muted)]">
              <span>{{ t('personalCenter.affiliate.availableCommission') }}</span>
              <span class="grid h-8 w-8 place-items-center rounded-[10px] bg-[var(--oc-volt-soft)] text-[var(--oc-pine)]">
                <Wallet class="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div class="text-[22px] font-bold tracking-[-0.03em] text-[var(--oc-pine)]">
              {{ dashboard.available_commission || '0.00' }}
            </div>
          </div>

          <div class="oc-bento flex flex-col gap-2 p-4 md:p-5">
            <div class="flex items-center justify-between text-xs font-semibold text-[var(--oc-muted)]">
              <span>{{ t('personalCenter.affiliate.withdrawnCommission') }}</span>
              <span class="grid h-8 w-8 place-items-center rounded-[10px] bg-[var(--oc-cobalt-soft)] text-[var(--oc-cobalt)]">
                <CheckCircle2 class="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div class="text-[22px] font-bold tracking-[-0.03em] text-[var(--oc-ink)]">
              {{ dashboard.withdrawn_commission || '0.00' }}
            </div>
          </div>
        </section>

        <!-- Bottom 2-Col Bento: Left = Withdraw Form, Right = Tabbed Commissions & Withdraw Records -->
        <section class="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <!-- Withdraw Form -->
          <div class="oc-bento p-5 md:p-6">
            <h2 class="text-[16px] font-bold text-[var(--oc-ink)]">
              {{ t('personalCenter.affiliate.withdrawTitle') }}
            </h2>
            <p class="mt-1 text-xs text-[var(--oc-muted)]">
              {{ t('personalCenter.affiliate.withdrawSubtitle') }}
            </p>

            <form class="mt-4 flex flex-col gap-3.5" @submit.prevent="handleApplyWithdraw">
              <div>
                <Label class="mb-1.5 block text-xs font-semibold text-[var(--oc-muted)]">
                  {{ t('personalCenter.affiliate.withdrawAmountLabel') }}
                </Label>
                <Input
                  v-model="withdrawForm.amount"
                  type="text"
                  inputmode="decimal"
                  class="h-10 rounded-xl bg-[var(--oc-subtle)]"
                  :placeholder="t('personalCenter.affiliate.withdrawAmountPlaceholder')"
                />
              </div>

              <div>
                <Label class="mb-1.5 block text-xs font-semibold text-[var(--oc-muted)]">
                  {{ t('personalCenter.affiliate.withdrawChannelLabel') }}
                </Label>
                <Select v-if="channelOptions.length > 0" v-model="withdrawForm.channel">
                  <SelectTrigger class="h-10 w-full rounded-xl bg-[var(--oc-subtle)]">
                    <SelectValue :placeholder="t('personalCenter.affiliate.withdrawChannelPlaceholder')" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="channel in channelOptions" :key="channel" :value="channel">
                      {{ channel }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  v-else
                  v-model="withdrawForm.channel"
                  type="text"
                  class="h-10 rounded-xl bg-[var(--oc-subtle)]"
                  :placeholder="t('personalCenter.affiliate.withdrawChannelPlaceholder')"
                />
              </div>

              <div>
                <Label class="mb-1.5 block text-xs font-semibold text-[var(--oc-muted)]">
                  {{ t('personalCenter.affiliate.withdrawAccountLabel') }}
                </Label>
                <Input
                  v-model="withdrawForm.account"
                  type="text"
                  class="h-10 rounded-xl bg-[var(--oc-subtle)]"
                  :placeholder="t('personalCenter.affiliate.withdrawAccountPlaceholder')"
                />
              </div>

              <button
                type="submit"
                :disabled="submittingWithdraw || dashboard.status === 'disabled'"
                class="oc-btn oc-btn-obsidian mt-1 h-10 w-full"
              >
                {{ submittingWithdraw ? t('personalCenter.affiliate.withdrawing') : t('personalCenter.affiliate.withdrawSubmit') }}
              </button>
            </form>
          </div>

          <!-- Tabbed Records Panel -->
          <div class="oc-bento overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--oc-line)] px-5 py-4">
              <div class="inline-flex rounded-full border border-[var(--oc-line)] bg-[var(--oc-muted-surface)] p-0.5">
                <button
                  type="button"
                  class="h-7 rounded-full px-3 text-xs font-semibold transition-colors"
                  :class="activeRecordTab === 'commissions' ? 'bg-[var(--oc-surface)] text-[var(--oc-ink)] shadow-xs' : 'text-[var(--oc-muted)]'"
                  @click="activeRecordTab = 'commissions'"
                >
                  {{ t('personalCenter.affiliate.commissionTitle') }}
                </button>
                <button
                  type="button"
                  class="h-7 rounded-full px-3 text-xs font-semibold transition-colors"
                  :class="activeRecordTab === 'withdraws' ? 'bg-[var(--oc-surface)] text-[var(--oc-ink)] shadow-xs' : 'text-[var(--oc-muted)]'"
                  @click="activeRecordTab = 'withdraws'"
                >
                  {{ t('personalCenter.affiliate.withdrawRecordTitle') }}
                </button>
              </div>

              <button
                type="button"
                class="oc-pill-btn h-8 text-xs"
                @click="activeRecordTab === 'commissions' ? loadCommissions(commissionsPagination.page) : loadWithdraws(withdrawsPagination.page)"
              >
                {{ t('orders.filters.refresh') }}
              </button>
            </div>

            <!-- Commissions Tab -->
            <div v-if="activeRecordTab === 'commissions'" class="p-4">
              <div v-if="commissionsLoading" class="space-y-2.5">
                <div v-for="idx in 3" :key="idx" class="h-12 animate-pulse rounded-xl bg-[var(--oc-subtle)]" />
              </div>
              <div v-else-if="commissions.length === 0" class="rounded-xl border border-dashed border-[var(--oc-line-strong)] px-4 py-8 text-center text-sm text-[var(--oc-muted)]">
                {{ t('personalCenter.affiliate.commissionEmpty') }}
              </div>
              <div v-else class="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow class="bg-[var(--oc-subtle)]">
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.table.orderNo') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.table.amount') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.table.status') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.table.createdAt') }}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="item in commissions" :key="item.id">
                      <TableCell class="px-4 font-mono text-xs tabular-nums text-[var(--oc-ink)]">-</TableCell>
                      <TableCell class="px-4 text-xs font-semibold tabular-nums text-[var(--oc-pine)]">{{ item.commission_amount }}</TableCell>
                      <TableCell class="px-4">
                        <Badge :variant="commissionStatusVariant(item.status)" size="sm">
                          {{ commissionStatusLabel(item.status) }}
                        </Badge>
                      </TableCell>
                      <TableCell class="px-4 text-xs tabular-nums text-[var(--oc-muted)]">{{ formatDate(item.created_at) }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <PaginationNav
                :current-page="commissionsPagination.page"
                :total-pages="commissionsPagination.total_page"
                :loading="commissionsLoading"
                :scroll-top="false"
                @change-page="loadCommissions"
              />
            </div>

            <!-- Withdraws Tab -->
            <div v-else class="p-4">
              <div v-if="withdrawsLoading" class="space-y-2.5">
                <div v-for="idx in 3" :key="idx" class="h-12 animate-pulse rounded-xl bg-[var(--oc-subtle)]" />
              </div>
              <div v-else-if="withdraws.length === 0" class="rounded-xl border border-dashed border-[var(--oc-line-strong)] px-4 py-8 text-center text-sm text-[var(--oc-muted)]">
                {{ t('personalCenter.affiliate.withdrawEmpty') }}
              </div>
              <div v-else class="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow class="bg-[var(--oc-subtle)]">
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.withdrawTable.amount') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.withdrawTable.channel') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.withdrawTable.status') }}</TableHead>
                      <TableHead class="px-4">{{ t('personalCenter.affiliate.withdrawTable.createdAt') }}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="item in withdraws" :key="item.id">
                      <TableCell class="px-4 text-xs font-semibold tabular-nums text-[var(--oc-ink)]">{{ item.amount }}</TableCell>
                      <TableCell class="px-4 text-xs text-[var(--oc-muted)]">{{ item.channel }}</TableCell>
                      <TableCell class="px-4">
                        <Badge :variant="withdrawStatusVariant(item.status)" size="sm">
                          {{ withdrawStatusLabel(item.status) }}
                        </Badge>
                      </TableCell>
                      <TableCell class="px-4 text-xs tabular-nums text-[var(--oc-muted)]">{{ formatDate(item.created_at) }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <PaginationNav
                :current-page="withdrawsPagination.page"
                :total-pages="withdrawsPagination.total_page"
                :loading="withdrawsLoading"
                :scroll-top="false"
                @change-page="loadWithdraws"
              />
            </div>
          </div>
        </section>
      </template>

      <!-- Not Opened Yet -->
      <section v-else class="oc-vault p-6 md:p-8">
        <div class="relative z-10 max-w-xl space-y-4">
          <span class="oc-badge oc-badge-pine">{{ t('personalCenter.tabs.affiliate') }}</span>
          <p class="text-sm text-[var(--oc-vcard-muted)]">
            {{ t('personalCenter.affiliate.notOpened') }}
          </p>
          <button
            type="button"
            :disabled="opening"
            class="oc-btn oc-btn-volt"
            @click="openAffiliate"
          >
            {{ opening ? t('personalCenter.affiliate.opening') : t('personalCenter.affiliate.openButton') }}
          </button>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { CheckCircle2, Clock, Copy, Wallet } from 'lucide-vue-next'
import {
  affiliateAPI,
  type AffiliateCommissionData,
  type AffiliateDashboardData,
  type AffiliateWithdrawData,
} from '../../../api'
import {
  AFFILIATE_COMMISSION_STATUS_AVAILABLE,
  AFFILIATE_COMMISSION_STATUS_PENDING_CONFIRM,
  AFFILIATE_COMMISSION_STATUS_REJECTED,
  AFFILIATE_COMMISSION_STATUS_WITHDRAWN,
  AFFILIATE_WITHDRAW_STATUS_PAID,
  AFFILIATE_WITHDRAW_STATUS_PENDING_REVIEW,
  AFFILIATE_WITHDRAW_STATUS_REJECTED,
} from '../../../constants/affiliate'
import { useAppStore } from '../../../stores/app'
import { pageAlertToneClass, pageAlertVariant, type PageAlert } from '../../../utils/alerts'
import type { BadgeTone } from '../../../utils/status'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import PaginationNav from '../../../components/PaginationNav.vue'

const { t } = useI18n()
const appStore = useAppStore()

const loading = ref(true)
const opening = ref(false)
const submittingWithdraw = ref(false)
const commissionsLoading = ref(false)
const withdrawsLoading = ref(false)
const activeRecordTab = ref<'commissions' | 'withdraws'>('commissions')
const dashboard = ref<AffiliateDashboardData | null>(null)
const panelAlert = ref<PageAlert | null>(null)

const commissions = ref<AffiliateCommissionData[]>([])
const withdraws = ref<AffiliateWithdrawData[]>([])

const commissionsPagination = reactive({ page: 1, page_size: 20, total: 0, total_page: 1 })
const withdrawsPagination = reactive({ page: 1, page_size: 20, total: 0, total_page: 1 })
const withdrawForm = reactive({ amount: '', channel: '', account: '' })

const channelOptions = computed(() => {
  const channels = appStore.config?.affiliate?.withdraw_channels
  if (!Array.isArray(channels)) return []
  return channels.map((item: unknown) => String(item || '').trim()).filter(Boolean)
})

const promotionUrl = computed(() => {
  if (!dashboard.value?.affiliate_code) return '-'
  const path = dashboard.value.promotion_path || `/?aff=${dashboard.value.affiliate_code}`
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}${path}`
})

const conversionRateValue = computed(() => {
  const value = Number(dashboard.value?.conversion_rate || 0)
  return Number.isFinite(value) ? value : 0
})

const conversionRateText = computed(() => `${conversionRateValue.value.toFixed(2)}%`)
const conversionRateProgress = computed(() => Math.min(100, Math.max(0, conversionRateValue.value)))

const formatDate = (raw?: string) => {
  if (!raw) return '-'
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return raw
  return date.toLocaleString()
}

const loadDashboard = async () => {
  try {
    const response = await affiliateAPI.dashboard()
    dashboard.value = response.data.data || null
  } catch (err: any) {
    panelAlert.value = {
      level: 'error',
      message: err?.message || t('personalCenter.affiliate.errors.loadFailed'),
    }
  }
}

const loadCommissions = async (page = 1) => {
  commissionsLoading.value = true
  try {
    const response = await affiliateAPI.commissions({ page, page_size: commissionsPagination.page_size })
    commissions.value = response.data.data || []
    Object.assign(commissionsPagination, response.data.pagination || commissionsPagination)
  } catch {
    commissions.value = []
  } finally {
    commissionsLoading.value = false
  }
}

const loadWithdraws = async (page = 1) => {
  withdrawsLoading.value = true
  try {
    const response = await affiliateAPI.withdraws({ page, page_size: withdrawsPagination.page_size })
    withdraws.value = response.data.data || []
    Object.assign(withdrawsPagination, response.data.pagination || withdrawsPagination)
  } catch {
    withdraws.value = []
  } finally {
    withdrawsLoading.value = false
  }
}

const reloadOpenedData = async () => {
  if (!dashboard.value?.opened) return
  await Promise.all([loadCommissions(1), loadWithdraws(1)])
}

const initialize = async () => {
  loading.value = true
  panelAlert.value = null
  await appStore.loadConfig()
  if (appStore.isResellerTenant) {
    loading.value = false
    return
  }
  await loadDashboard()
  await reloadOpenedData()
  loading.value = false
}

const openAffiliate = async () => {
  opening.value = true
  panelAlert.value = null
  try {
    await affiliateAPI.open()
    await loadDashboard()
    await reloadOpenedData()
    panelAlert.value = { level: 'success', message: t('personalCenter.affiliate.openSuccess') }
  } catch (err: any) {
    panelAlert.value = { level: 'error', message: err?.message || t('personalCenter.affiliate.errors.openFailed') }
  } finally {
    opening.value = false
  }
}

const handleApplyWithdraw = async () => {
  panelAlert.value = null
  if (!withdrawForm.amount.trim()) {
    panelAlert.value = { level: 'warning', message: t('personalCenter.affiliate.errors.withdrawAmountRequired') }
    return
  }
  if (!withdrawForm.channel.trim()) {
    panelAlert.value = { level: 'warning', message: t('personalCenter.affiliate.errors.withdrawChannelRequired') }
    return
  }
  if (!withdrawForm.account.trim()) {
    panelAlert.value = { level: 'warning', message: t('personalCenter.affiliate.errors.withdrawAccountRequired') }
    return
  }

  submittingWithdraw.value = true
  try {
    await affiliateAPI.applyWithdraw({
      amount: withdrawForm.amount.trim(),
      channel: withdrawForm.channel.trim(),
      account: withdrawForm.account.trim(),
    })
    withdrawForm.amount = ''
    withdrawForm.account = ''
    panelAlert.value = { level: 'success', message: t('personalCenter.affiliate.withdrawSuccess') }
    await Promise.all([loadDashboard(), loadWithdraws(1)])
  } catch (err: any) {
    panelAlert.value = { level: 'error', message: err?.message || t('personalCenter.affiliate.errors.withdrawFailed') }
  } finally {
    submittingWithdraw.value = false
  }
}

const copyPromotionUrl = async () => {
  if (!dashboard.value?.affiliate_code || !promotionUrl.value || promotionUrl.value === '-') return
  try {
    await navigator.clipboard.writeText(promotionUrl.value)
    panelAlert.value = { level: 'success', message: t('personalCenter.affiliate.copySuccess') }
  } catch {
    panelAlert.value = { level: 'error', message: t('personalCenter.affiliate.errors.copyFailed') }
  }
}

const commissionStatusLabel = (status?: string) => {
  if (status === AFFILIATE_COMMISSION_STATUS_PENDING_CONFIRM) return t('personalCenter.affiliate.commissionStatus.pendingConfirm')
  if (status === AFFILIATE_COMMISSION_STATUS_AVAILABLE) return t('personalCenter.affiliate.commissionStatus.available')
  if (status === AFFILIATE_COMMISSION_STATUS_REJECTED) return t('personalCenter.affiliate.commissionStatus.rejected')
  if (status === AFFILIATE_COMMISSION_STATUS_WITHDRAWN) return t('personalCenter.affiliate.commissionStatus.withdrawn')
  return status || '-'
}

const commissionStatusVariant = (status?: string): BadgeTone => {
  if (status === AFFILIATE_COMMISSION_STATUS_PENDING_CONFIRM) return 'warning'
  if (status === AFFILIATE_COMMISSION_STATUS_AVAILABLE) return 'success'
  if (status === AFFILIATE_COMMISSION_STATUS_WITHDRAWN) return 'info'
  return 'neutral'
}

const withdrawStatusLabel = (status?: string) => {
  if (status === AFFILIATE_WITHDRAW_STATUS_PENDING_REVIEW) return t('personalCenter.affiliate.withdrawStatus.pendingReview')
  if (status === AFFILIATE_WITHDRAW_STATUS_PAID) return t('personalCenter.affiliate.withdrawStatus.paid')
  if (status === AFFILIATE_WITHDRAW_STATUS_REJECTED) return t('personalCenter.affiliate.withdrawStatus.rejected')
  return status || '-'
}

const withdrawStatusVariant = (status?: string): BadgeTone => {
  if (status === AFFILIATE_WITHDRAW_STATUS_PENDING_REVIEW) return 'warning'
  if (status === AFFILIATE_WITHDRAW_STATUS_PAID) return 'success'
  return 'neutral'
}

onMounted(() => {
  void initialize()
})
</script>
