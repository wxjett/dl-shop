<template>
  <!-- Affiliate has its own dedicated Orbit workspace view (no duplicate Personal Center chrome) -->
  <OrbitAffiliateView v-if="currentSection === 'affiliate'" />

  <!-- Personal Center Workspace -->
  <div v-else class="flex flex-col gap-5">
    <!-- Clean Orbit Vault User Header Card (No tier discount pill on the right) -->
    <header class="oc-vault p-4 md:p-6">
      <svg class="pointer-events-none absolute -right-8 -top-10 h-[210px] w-[210px] opacity-35" viewBox="0 0 260 260" fill="none" aria-hidden="true">
        <ellipse cx="130" cy="130" rx="112" ry="52" transform="rotate(-24 130 130)" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.2" />
        <ellipse cx="130" cy="130" rx="84" ry="38" transform="rotate(-24 130 130)" stroke="#34bf26" stroke-opacity="0.34" stroke-width="1.2" />
      </svg>
      <div class="relative z-10 flex items-center gap-3.5 md:gap-4">
        <div class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[var(--oc-obsidian)] text-lg font-extrabold text-[var(--oc-volt)] shadow-[inset_0_0_0_2px_rgba(52,191,38,0.3)] md:h-14 md:w-14 md:text-xl dark:bg-[var(--oc-volt-soft)] dark:text-[var(--oc-pine)]">
          {{ displayInitial }}
        </div>
        <div class="min-w-0">
          <p class="hidden text-xs font-semibold text-[var(--oc-pine)] md:block">
            {{ t('personalCenter.title') }}
          </p>
          <h1 class="truncate text-lg font-bold tracking-[-0.02em] text-[var(--oc-vcard-ink)] md:mt-0.5 md:text-2xl">
            {{ userProfileStore.displayName }}
          </h1>
          <p class="truncate text-xs text-[var(--oc-vcard-muted)] md:text-sm">
            {{ userProfileStore.profile?.email || t('personalCenter.subtitle') }}
          </p>
        </div>
      </div>
    </header>

    <!-- Mobile Sub-Nav (Layout A: 4-Column Equal-Width Icon Tile Grid) -->
    <nav class="oc-bento grid grid-cols-4 gap-1.5 p-2 lg:hidden" :aria-label="t('personalCenter.title')">
      <button
        v-for="item in orbitPersonalItems"
        :key="item.key"
        type="button"
        class="flex flex-col items-center justify-center gap-1 rounded-[13px] border px-1 py-2.5 text-center text-[11px] font-semibold transition-all"
        :class="currentSection === item.key
          ? 'border-[var(--oc-active-bg)] bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]'
          : 'border-transparent bg-[var(--oc-subtle)] text-[var(--oc-ink-2)] hover:bg-[var(--oc-muted-surface)]'"
        :aria-current="currentSection === item.key ? 'page' : undefined"
        @click="switchSection(item.key)"
      >
        <component
          :is="item.icon"
          class="h-4 w-4 shrink-0"
          :class="currentSection === item.key ? 'text-[var(--oc-volt)]' : 'text-[var(--oc-muted)]'"
          aria-hidden="true"
        />
        <span class="w-full truncate leading-tight">{{ personalTabLabel(item.key, item.label) }}</span>
      </button>
    </nav>

    <!-- Desktop 12-Col Grid (Inner Sub-Nav + Panels) -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <!-- Desktop Inner Sub-Nav -->
      <aside class="hidden lg:col-span-3 lg:block">
        <div class="oc-bento sticky top-[76px] flex flex-col gap-1 p-2.5">
          <button
            v-for="item in orbitPersonalItems"
            :key="item.key"
            type="button"
            class="orbit-nav-item"
            :class="currentSection === item.key && 'is-active'"
            :aria-current="currentSection === item.key ? 'page' : undefined"
            @click="switchSection(item.key)"
          >
            <component :is="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ personalTabLabel(item.key, item.label) }}</span>
          </button>
        </div>
      </aside>

      <!-- Main Panels -->
      <section class="pc-panels space-y-4 lg:col-span-9">
        <Alert
          v-if="globalAlert"
          :variant="pageAlertVariant(globalAlert.level)"
          :class="pageAlertToneClass(globalAlert.level)"
        >
          <AlertDescription>{{ globalAlert.message }}</AlertDescription>
        </Alert>

        <!-- Overview Section (2x2 / 4-col KPI Bento + Member Level + Exclusive Prices; NO Recent Orders) -->
        <template v-if="currentSection === 'overview'">
          <div class="grid grid-cols-2 gap-3 tabular-nums lg:grid-cols-4 lg:gap-4">
            <div class="oc-bento flex flex-col gap-2 p-3.5 md:p-4">
              <div class="flex items-center justify-between text-[11.5px] font-semibold text-[var(--oc-muted)]">
                <span>{{ t('personalCenter.tabs.orders') }}</span>
                <span class="grid h-7 w-7 place-items-center rounded-lg bg-[var(--oc-cobalt-soft)] text-[var(--oc-cobalt)]">
                  <ShoppingBag class="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <div class="text-[20px] font-bold tracking-[-0.025em] text-[var(--oc-ink)]">
                {{ userProfileStore.loadingOrders ? '—' : userProfileStore.ordersTotal }}
              </div>
            </div>

            <div class="oc-bento flex flex-col gap-2 p-3.5 md:p-4">
              <div class="flex items-center justify-between text-[11.5px] font-semibold text-[var(--oc-muted)]">
                <span>{{ t('personalCenter.memberLevel.currentLevel') }}</span>
                <span class="grid h-7 w-7 place-items-center rounded-lg bg-[var(--oc-volt-soft)] text-[var(--oc-pine)]">
                  <Crown class="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <div class="flex items-center gap-1.5 text-[17px] font-bold tracking-[-0.02em] text-[var(--oc-ink)]">
                <img
                  v-if="isImagePath(userProfileStore.currentLevel?.icon)"
                  :src="getImageUrl(userProfileStore.currentLevel!.icon)"
                  class="h-4 w-4 shrink-0 object-contain"
                  alt=""
                />
                <span class="truncate">{{ levelName(userProfileStore.currentLevel) }}</span>
              </div>
            </div>

            <div class="oc-bento flex flex-col gap-2 p-3.5 md:p-4">
              <div class="flex items-center justify-between text-[11.5px] font-semibold text-[var(--oc-muted)]">
                <span>{{ t('personalCenter.memberLevel.discountRate') }}</span>
                <span class="grid h-7 w-7 place-items-center rounded-lg bg-[var(--oc-amber-soft)] text-[var(--oc-amber)]">
                  <Percent class="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <div class="text-[17px] font-bold tracking-[-0.02em] text-[var(--oc-pine)]">
                {{ discountText }}
              </div>
            </div>

            <div class="oc-bento flex flex-col gap-2 p-3.5 md:p-4">
              <div class="flex items-center justify-between text-[11.5px] font-semibold text-[var(--oc-muted)]">
                <span>{{ t('personalCenter.overview.accountLabel') }}</span>
                <span class="grid h-7 w-7 place-items-center rounded-lg bg-[var(--oc-volt-soft)] text-[var(--oc-pine)]">
                  <ShieldCheck class="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <div>
                <Badge :variant="emailVerifiedVariant" size="sm">{{ emailVerifiedLabel }}</Badge>
              </div>
            </div>
          </div>

          <!-- Member Level Upgrade Progress Card -->
          <div v-if="userProfileStore.memberLevels.length > 0" class="oc-bento p-5 md:p-6">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex items-center gap-3">
                <div class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--oc-subtle)] text-lg">
                  <img
                    v-if="isImagePath(userProfileStore.currentLevel?.icon)"
                    :src="getImageUrl(userProfileStore.currentLevel!.icon)"
                    class="h-6 w-6 object-contain"
                    alt=""
                  />
                  <span v-else>{{ userProfileStore.currentLevel?.icon || '👑' }}</span>
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-medium text-[var(--oc-muted)]">{{ t('personalCenter.memberLevel.currentLevel') }}</p>
                  <p class="truncate text-[16px] font-bold text-[var(--oc-ink)]">{{ levelName(userProfileStore.currentLevel) }}</p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="oc-badge oc-badge-pine px-3 py-1 text-xs">
                  {{ t('personalCenter.memberLevel.discountRate') }} · {{ discountText }}
                </span>
                <span
                  v-if="!userProfileStore.nextLevel && userProfileStore.currentLevel"
                  class="oc-badge oc-badge-pine px-3 py-1 text-xs"
                >
                  {{ t('personalCenter.memberLevel.highestLevel') }}
                </span>
              </div>
            </div>

            <div
              v-if="userProfileStore.nextLevel && userProfileStore.upgradeProgress"
              class="mt-4 space-y-3 rounded-[14px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] p-4"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-[var(--oc-muted)]">
                  {{ t('personalCenter.memberLevel.nextLevel') }}: <strong class="text-[var(--oc-ink)]">{{ levelName(userProfileStore.nextLevel) }}</strong>
                </span>
                <span
                  v-if="userProfileStore.nextLevel.discount_rate < 100"
                  class="font-semibold text-[var(--oc-pine)]"
                >
                  {{ t('personalCenter.memberLevel.discountOff', { n: userProfileStore.nextLevel.discount_rate / 10 }) }}
                </span>
              </div>

              <div v-if="userProfileStore.upgradeProgress.rechargePercent !== null" class="space-y-1.5">
                <div class="flex items-center justify-between text-xs text-[var(--oc-muted)]">
                  <span>{{ t('personalCenter.memberLevel.rechargeProgress') }}</span>
                  <span class="tabular-nums">
                    {{ userProfileStore.upgradeProgress.recharged.toFixed(2) }} / {{ userProfileStore.upgradeProgress.rechargeThreshold.toFixed(2) }}
                  </span>
                </div>
                <div class="h-[7px] w-full overflow-hidden rounded-full bg-[var(--oc-muted-surface)]">
                  <div
                    class="h-full rounded-full bg-[var(--oc-volt)] transition-all"
                    :style="{ width: `${userProfileStore.upgradeProgress.rechargePercent}%` }"
                  />
                </div>
              </div>

              <div v-if="userProfileStore.upgradeProgress.spendPercent !== null" class="space-y-1.5">
                <div class="flex items-center justify-between text-xs text-[var(--oc-muted)]">
                  <span>{{ t('personalCenter.memberLevel.spendProgress') }}</span>
                  <span class="tabular-nums">
                    {{ userProfileStore.upgradeProgress.spent.toFixed(2) }} / {{ userProfileStore.upgradeProgress.spendThreshold.toFixed(2) }}
                  </span>
                </div>
                <div class="h-[7px] w-full overflow-hidden rounded-full bg-[var(--oc-muted-surface)]">
                  <div
                    class="h-full rounded-full bg-[var(--oc-volt)] transition-all"
                    :style="{ width: `${userProfileStore.upgradeProgress.spendPercent}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Exclusive Product Prices (1:1 parity with classic: total, hint, unavailable state, showAll) -->
          <div v-if="exclusivePriceItems.length > 0" class="oc-bento p-5 md:p-6">
            <div class="mb-1 flex flex-wrap items-center gap-2">
              <h2 class="text-[15.5px] font-bold text-[var(--oc-ink)]">
                {{ t('personalCenter.exclusivePrice.title') }}
              </h2>
              <span v-if="hasMoreExclusivePrices" class="oc-badge oc-badge-muted">
                {{ t('personalCenter.exclusivePrice.total', { n: exclusivePriceItems.length }) }}
              </span>
            </div>
            <p class="mb-3.5 text-xs text-[var(--oc-muted)]">
              {{ t('personalCenter.exclusivePrice.hint') }}
            </p>
            <div class="flex flex-col gap-2">
              <div
                v-for="row in visibleExclusivePriceItems"
                :key="row.key"
                class="flex flex-col gap-2 rounded-xl border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                :class="row.unavailable && 'opacity-75'"
              >
                <div class="min-w-0">
                  <RouterLink
                    v-if="row.to"
                    :to="row.to"
                    class="block truncate text-sm font-semibold text-[var(--oc-ink)] hover:text-[var(--oc-pine)]"
                  >
                    {{ row.title }}
                  </RouterLink>
                  <span v-else class="block truncate text-sm font-semibold text-[var(--oc-muted)]">
                    {{ row.title }}
                  </span>
                  <div v-if="row.skuText" class="mt-0.5 truncate text-xs text-[var(--oc-muted)]">
                    {{ row.skuText }}
                  </div>
                  <div v-if="row.unavailable" class="mt-1">
                    <span class="oc-badge oc-badge-amber">
                      {{ t('personalCenter.exclusivePrice.unavailable') }}
                    </span>
                  </div>
                </div>
                <span
                  class="shrink-0 font-bold tabular-nums"
                  :class="row.unavailable ? 'text-[var(--oc-muted)] line-through' : 'text-[var(--oc-pine)]'"
                >
                  {{ row.priceText }}
                </span>
              </div>
            </div>
            <div v-if="hasMoreExclusivePrices" class="mt-3 text-center">
              <button
                type="button"
                class="oc-pill-btn h-8 text-xs"
                @click="toggleExclusivePrices"
              >
                {{ exclusivePriceExpanded
                  ? t('personalCenter.exclusivePrice.collapse')
                  : t('personalCenter.exclusivePrice.showAll', { n: exclusivePriceItems.length }) }}
              </button>
            </div>
          </div>
        </template>

        <ProfilePanel v-else-if="currentSection === 'profile'" />
        <SecurityPanel v-else-if="currentSection === 'security'" />
        <OrdersPanel v-else-if="currentSection === 'orders'" />
        <WalletPanel v-else-if="currentSection === 'wallet'" />
        <GiftCardPanel v-else-if="currentSection === 'giftCard'" />
        <ApiPanel v-else-if="currentSection === 'api'" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import { Crown, Percent, ShieldCheck, ShoppingBag } from 'lucide-vue-next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { pageAlertToneClass, pageAlertVariant } from '../../utils/alerts'
import { getImageUrl } from '../../utils/image'
import { usePersonalCenter, type PersonalSection } from '../../composables/usePersonalCenter'
import OrbitAffiliateView from './components/OrbitAffiliateView.vue'

const ProfilePanel = defineAsyncComponent(() => import('../../views/personal/ProfilePanel.vue'))
const SecurityPanel = defineAsyncComponent(() => import('../../views/personal/SecurityPanel.vue'))
const OrdersPanel = defineAsyncComponent(() => import('../../views/personal/OrdersPanel.vue'))
const WalletPanel = defineAsyncComponent(() => import('../../views/personal/WalletPanel.vue'))
const GiftCardPanel = defineAsyncComponent(() => import('../../views/personal/GiftCardPanel.vue'))
const ApiPanel = defineAsyncComponent(() => import('../../views/personal/ApiPanel.vue'))

const props = withDefaults(defineProps<{ section?: PersonalSection }>(), { section: 'overview' })
const { t } = useI18n()

const {
  userProfileStore,
  visibleSectionItems,
  currentSection,
  globalAlert,
  displayInitial,
  switchSection,
  emailVerifiedLabel,
  emailVerifiedVariant,
  discountText,
  isImagePath,
  levelName,
  exclusivePriceItems,
  exclusivePriceExpanded,
  hasMoreExclusivePrices,
  visibleExclusivePriceItems,
  toggleExclusivePrices,
} = usePersonalCenter(() => props.section)

// Affiliate lives as a top-level item in OrbitLayout's sidebar & mobile tabbar — exclude duplicate here
const orbitPersonalItems = computed(() =>
  visibleSectionItems.value.filter((item) => item.key !== 'affiliate'),
)

// Keep tidy 4-char labels on mobile 4-column grid while respecting i18n
const personalTabLabel = (key: PersonalSection, fallbackKey: string) => {
  if (key === 'overview') return t('orbit.personal.overviewTab')
  if (key === 'giftCard') return t('orbit.personal.giftCardShort')
  return t(fallbackKey)
}
</script>
