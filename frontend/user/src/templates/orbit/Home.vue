<template>
  <div class="orbit-home flex flex-col gap-5">
    <!-- ==================== TOP BENTO SECTION ==================== -->
    <section
      class="grid grid-cols-1 gap-4"
      :class="showDesktopNoticeCard ? 'xl:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]' : ''"
    >
      <!-- Left: Orbit Vault Hero Card (Integrates backend banners if present, else orbital brand vault) -->
      <div
        v-if="bannerLoading"
        class="oc-bento h-[220px] animate-pulse bg-[var(--oc-muted-surface)]"
      />
      <div
        v-else-if="banners.length > 0 && heroImage"
        class="oc-vault relative flex min-h-[240px] flex-col justify-end p-5 md:min-h-[270px] md:p-7"
        @touchstart="onBannerTouchStart"
        @touchend="onBannerTouchEnd"
      >
        <Transition name="banner-fade" mode="out-in">
          <img
            :key="heroImage"
            :src="heroImage"
            alt=""
            class="absolute inset-0 h-full w-full object-cover"
          />
        </Transition>
        <div class="absolute inset-0 bg-gradient-to-tr from-[#090a09]/80 via-[#090a09]/35 to-transparent" />
        <div class="relative z-10 flex flex-col gap-2.5 text-white">
          <span class="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#34bf26]/20 px-2.5 py-1 text-[11px] font-bold text-[#62de70] backdrop-blur-sm">
            <span class="h-1.5 w-1.5 rounded-full bg-[#34bf26]" />
            {{ heroBadge }}
          </span>
          <h1 class="line-clamp-2 max-w-[20em] text-2xl font-bold leading-tight tracking-[-0.03em] md:text-[32px]">
            {{ heroTitle }}
          </h1>
          <p v-if="heroSubtitle" class="line-clamp-2 max-w-xl text-sm text-white/80">
            {{ heroSubtitle }}
          </p>
          <div class="mt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              class="oc-btn oc-btn-volt"
              @click="goToHeroLink"
            >
              {{ heroPrimaryButtonText }}
            </button>
            <RouterLink
              v-if="!userAuthStore.isAuthenticated"
              to="/guest/orders"
              class="oc-btn border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
            >
              {{ t('navbar.guestOrders') }}
            </RouterLink>
          </div>
        </div>
        <!-- Carousel dots -->
        <div v-if="bannerCount > 1" class="absolute bottom-4 right-5 z-10 flex items-center gap-1.5">
          <button
            v-for="(_, index) in banners"
            :key="`orbit-dot-${index}`"
            type="button"
            class="h-1.5 rounded-full transition-all"
            :class="index === currentBannerIndex ? 'w-7 bg-[#34bf26]' : 'w-1.5 bg-white/45 hover:bg-white/80'"
            :aria-label="t('common.switchBanner', { n: index + 1 })"
            @click="selectHeroBanner(index)"
          />
        </div>
      </div>

      <!-- Default Orbital Brand Vault Hero (When no backend banners are configured) -->
      <template v-else>
        <!-- Mobile Compact Single-Line Strip (< md) -->
        <div class="oc-vault flex items-center justify-between gap-3 rounded-[16px] px-3.5 py-2.5 md:hidden">
          <svg class="pointer-events-none absolute -right-5 -top-8 h-[130px] w-[130px] opacity-35" viewBox="0 0 260 260" fill="none" aria-hidden="true">
            <ellipse cx="130" cy="130" rx="112" ry="52" transform="rotate(-24 130 130)" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.4" />
            <ellipse cx="130" cy="130" rx="84" ry="38" transform="rotate(-24 130 130)" stroke="#34bf26" stroke-opacity="0.34" stroke-width="1.4" />
            <circle cx="196" cy="98" r="4" fill="#34bf26" />
          </svg>
          <div class="relative z-10 flex min-w-0 items-center gap-2">
            <span class="oc-volt-dot" />
            <span class="truncate text-[13px] font-semibold text-[var(--oc-vcard-ink)]">
              {{ brandDescription || t('home.hero.badge') }}
            </span>
          </div>
          <RouterLink
            v-if="userAuthStore.isAuthenticated"
            to="/me/orders"
            class="oc-btn oc-btn-glass relative z-10 h-8 shrink-0 px-3 text-[12px]"
          >
            {{ t('personalCenter.tabs.orders') }}
          </RouterLink>
          <RouterLink
            v-else
            to="/guest/orders"
            class="oc-btn oc-btn-glass relative z-10 h-8 shrink-0 px-3 text-[12px]"
          >
            {{ t('navbar.guestOrders') }}
          </RouterLink>
        </div>

        <!-- Desktop Orbital Brand Vault Card (>= md, Balanced Compact Layout) -->
        <div class="oc-vault hidden flex-col justify-between gap-3.5 rounded-[20px] px-5 py-4 md:flex">
          <svg class="pointer-events-none absolute -right-7 -top-10 h-[220px] w-[220px] opacity-35" viewBox="0 0 260 260" fill="none" aria-hidden="true">
            <ellipse cx="130" cy="130" rx="112" ry="52" transform="rotate(-24 130 130)" stroke="currentColor" stroke-opacity="0.14" stroke-width="1.2" />
            <ellipse cx="130" cy="130" rx="84" ry="38" transform="rotate(-24 130 130)" stroke="#34bf26" stroke-opacity="0.34" stroke-width="1.2" />
            <circle cx="196" cy="98" r="4" fill="#34bf26" />
          </svg>

          <div class="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2.5">
                <h1 class="text-[21px] font-bold leading-snug tracking-[-0.025em] text-[var(--oc-vcard-ink)]">
                  {{ userAuthStore.isAuthenticated ? t('orbit.home.welcomeBack', { name: userDisplayName }) : brandSiteName }}
                </h1>
                <span class="inline-flex items-center gap-1.5 rounded-full bg-[var(--oc-volt-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--oc-pine)]">
                  <span class="oc-volt-dot h-1.5 w-1.5" />
                  {{ t('home.hero.badge') }}
                </span>
              </div>
              <p class="mt-1 max-w-[56ch] text-[13px] text-[var(--oc-vcard-muted)]">
                {{ brandDescription || t('home.hero.subtitle') }}
              </p>
            </div>

            <div class="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                class="oc-btn oc-btn-volt h-[34px] px-4 text-[12.5px]"
                @click="scrollToCatalog"
              >
                {{ t('home.hero.cta') }}
              </button>
              <template v-if="userAuthStore.isAuthenticated">
                <RouterLink to="/me/orders" class="oc-btn oc-btn-glass h-[34px] px-3.5 text-[12.5px]">
                  {{ t('personalCenter.tabs.orders') }}
                </RouterLink>
                <RouterLink to="/me/wallet" class="oc-btn oc-btn-glass h-[34px] px-3.5 text-[12.5px]">
                  {{ t('personalCenter.tabs.wallet') }}
                </RouterLink>
              </template>
              <RouterLink v-else to="/guest/orders" class="oc-btn oc-btn-glass h-[34px] px-3.5 text-[12.5px]">
                {{ t('navbar.guestOrders') }}
              </RouterLink>
            </div>
          </div>

          <!-- Logged-in compact desktop asset bar -->
          <div
            v-if="userAuthStore.isAuthenticated"
            class="relative z-10 grid grid-cols-4 overflow-hidden rounded-[12px] border border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] bg-[color-mix(in_srgb,var(--oc-vcard-ink)_4%,transparent)] tabular-nums"
          >
            <div class="flex flex-col gap-0.5 px-3 py-2">
              <span class="text-[11px] text-[var(--oc-vcard-muted)]">{{ t('personalCenter.tabs.wallet') }}</span>
              <strong class="text-[15px] font-bold">
                {{ homeBalance ?? '—' }}
                <em v-if="homeBalance !== null" class="ml-0.5 text-[10.5px] not-italic text-[var(--oc-pine)]">{{ siteCurrency }}</em>
              </strong>
            </div>
            <div class="flex flex-col gap-0.5 border-l border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] px-3 py-2">
              <span class="text-[11px] text-[var(--oc-vcard-muted)]">{{ t('personalCenter.tabs.orders') }}</span>
              <strong class="text-[15px] font-bold">{{ userProfileStore.ordersTotal }}</strong>
            </div>
            <div class="flex flex-col gap-0.5 border-l border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] px-3 py-2">
              <span class="text-[11px] text-[var(--oc-vcard-muted)]">{{ t('personalCenter.memberLevel.currentLevel') }}</span>
              <strong class="truncate text-[14px] font-bold">{{ currentLevelLabel }}</strong>
            </div>
            <div class="flex flex-col gap-0.5 border-l border-[color-mix(in_srgb,var(--oc-vcard-ink)_8%,transparent)] px-3 py-2">
              <span class="text-[11px] text-[var(--oc-vcard-muted)]">{{ t('personalCenter.memberLevel.discountRate') }}</span>
              <strong class="text-[14px] font-bold text-[var(--oc-pine)]">{{ discountLabel }}</strong>
            </div>
          </div>
        </div>
      </template>

      <!-- Right: Latest Announcements & Posts Bento Card (Desktop) -->
      <aside
        v-if="showDesktopNoticeCard && leadPost"
        class="oc-bento hidden flex-col gap-3 p-5 xl:flex"
      >
        <div class="flex items-center justify-between gap-2">
          <h2 class="inline-flex items-center gap-2 text-[15.5px] font-bold tracking-[-0.015em] text-[var(--oc-ink)]">
            <Bell class="h-4 w-4 text-[var(--oc-pine)]" aria-hidden="true" />
            {{ t('home.latest.title') }}
          </h2>
          <div class="flex items-center gap-2">
            <RouterLink
              v-if="noticeEnabled"
              to="/notice"
              class="text-xs font-semibold text-[var(--oc-pine)] hover:underline"
            >
              {{ t('nav.notice') }}
            </RouterLink>
            <RouterLink
              v-if="blogEnabled"
              to="/blog"
              class="text-xs font-semibold text-[var(--oc-pine)] hover:underline"
            >
              {{ t('nav.blog') }}
            </RouterLink>
          </div>
        </div>

        <RouterLink
          :to="`/blog/${leadPost.slug}`"
          class="group rounded-[14px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] p-3.5 transition-colors hover:border-[var(--oc-line-strong)]"
        >
          <div class="mb-1.5 flex items-center gap-2 text-[11.5px] text-[var(--oc-muted)]">
            <span class="oc-badge oc-badge-pine">{{ postTypeLabel(leadPost) }}</span>
            <time class="tabular-nums">{{ formatDate(leadPost.published_at) }}</time>
          </div>
          <h3 class="line-clamp-2 text-[14px] font-semibold leading-snug text-[var(--oc-ink)] group-hover:text-[var(--oc-pine)]">
            {{ getLocalizedText(leadPost.title) }}
          </h3>
          <p v-if="getLocalizedText(leadPost.summary)" class="mt-1 line-clamp-2 text-[12.5px] text-[var(--oc-muted)]">
            {{ getLocalizedText(leadPost.summary) }}
          </p>
        </RouterLink>

        <ul v-if="posts.length > 1" class="flex flex-col gap-1">
          <li v-for="post in posts.slice(1)" :key="post.id">
            <RouterLink
              :to="`/blog/${post.slug}`"
              class="flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[13px] transition-colors hover:bg-[var(--oc-subtle)]"
            >
              <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--oc-pine)]" />
              <span class="min-w-0 flex-1 truncate font-medium text-[var(--oc-ink)]">
                {{ getLocalizedText(post.title) }}
              </span>
              <time class="shrink-0 text-[11.5px] tabular-nums text-[var(--oc-muted)]">
                {{ formatDate(post.published_at) }}
              </time>
            </RouterLink>
          </li>
        </ul>
      </aside>
    </section>

    <!-- Compact single-line announcement bar for smaller viewports -->
    <RouterLink
      v-if="latestSectionVisible && leadPost"
      :to="`/blog/${leadPost.slug}`"
      class="oc-bento flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] xl:hidden"
    >
      <span class="oc-badge oc-badge-pine">{{ postTypeLabel(leadPost) }}</span>
      <span class="min-w-0 flex-1 truncate font-semibold text-[var(--oc-ink)]">
        {{ getLocalizedText(leadPost.title) }}
      </span>
      <ChevronRight class="h-4 w-4 shrink-0 text-[var(--oc-muted)]" aria-hidden="true" />
    </RouterLink>

    <!-- ==================== PRODUCT CATALOG (Horizontal Category Pills + Card & List Modes) ==================== -->
    <div ref="catalogMountRef" class="scroll-mt-[72px] lg:scroll-mt-[76px]">
      <OrbitProductCatalog
        :layout="isListMode ? 'list' : 'grid'"
        @category-name="seoCategoryName = $event"
      />
    </div>

    <AnnouncementModal
      v-if="activeAnnouncement"
      :announcement="activeAnnouncement"
      :visible="announcementVisible"
      @update:visible="announcementVisible = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Bell, ChevronRight } from 'lucide-vue-next'
import { postAPI, walletAPI } from '../../api'
import OrbitProductCatalog from './components/OrbitProductCatalog.vue'
import AnnouncementModal from '../../components/AnnouncementModal.vue'
import { useAppStore } from '../../stores/app'
import { useUserAuthStore } from '../../stores/userAuth'
import { useUserProfileStore } from '../../stores/userProfile'
import { useLocalized } from '../../composables/useProduct'
import { useBannerCarousel } from '../../composables/useBannerCarousel'
import { useAnnouncement, type HomeAnnouncement } from '../../composables/useAnnouncement'
import { useFooterConfig } from '../../composables/useFooterConfig'
import { useNavConfig } from '../../composables/useNavConfig'
import { usePageSeo } from '../../composables/usePageSeo'

const { t, locale } = useI18n()
const appStore = useAppStore()
const userAuthStore = useUserAuthStore()
const userProfileStore = useUserProfileStore()
const { getLocalizedText } = useLocalized()
const { brandSiteName, brandDescription } = useFooterConfig()
const { isListMode, blogEnabled, noticeEnabled } = useNavConfig()

const catalogMountRef = ref<HTMLElement | null>(null)
const seoCategoryName = ref('')
const posts = ref<any[]>([])
const homeBalance = ref<string | null>(null)

const { shouldShow } = useAnnouncement()
const activeAnnouncement = ref<HomeAnnouncement | null>(null)
const announcementVisible = ref(false)

const {
  banners,
  bannerLoading,
  currentBannerIndex,
  bannerCount,
  heroImage,
  heroBadge,
  heroTitle,
  heroSubtitle,
  heroPrimaryButtonText,
  loadBanners,
  selectHeroBanner,
  goToHeroLink,
  onBannerTouchStart,
  onBannerTouchEnd,
  stopHeroAutoPlay,
} = useBannerCarousel()

const latestSectionVisible = computed(() => blogEnabled.value || noticeEnabled.value)
const leadPost = computed(() => posts.value[0] || null)
const showDesktopNoticeCard = computed(() => latestSectionVisible.value && posts.value.length > 0)
const siteCurrency = computed(() => String(appStore.config?.currency || 'CNY'))

const userDisplayName = computed(() => {
  return String(
    userProfileStore.profile?.nickname
      || userAuthStore.user?.nickname
      || userProfileStore.profile?.email
      || userAuthStore.user?.email
      || '',
  ).trim() || t('navbar.personalCenter')
})

const currentLevelLabel = computed(() => {
  const lvl = userProfileStore.currentLevel
  if (!lvl) return t('personalCenter.memberLevel.defaultLevel')
  const loc = locale.value as string
  return lvl.name[loc] || lvl.name['zh-CN'] || lvl.name['en'] || lvl.slug || t('personalCenter.memberLevel.defaultLevel')
})

const discountLabel = computed(() => {
  const lvl = userProfileStore.currentLevel
  if (lvl && lvl.discount_rate < 100) {
    return t('personalCenter.memberLevel.discountOff', { n: lvl.discount_rate / 10 })
  }
  return t('personalCenter.memberLevel.noDiscount')
})

const postTypeLabel = (post: any) => (post?.type === 'notice' ? t('nav.notice') : t('nav.blog'))

const formatDate = (raw?: string) => {
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const scrollToCatalog = () => {
  catalogMountRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

usePageSeo({
  canonicalPath: () => '/',
  title: () => seoCategoryName.value || brandSiteName.value,
})

const loadPosts = async () => {
  if (!latestSectionVisible.value) return
  try {
    const res = await postAPI.list({ page: 1, page_size: 4 })
    posts.value = res.data.data || []
  } catch {
    posts.value = []
  }
}

const loadHomeUserSnapshot = async () => {
  if (!userAuthStore.isAuthenticated) return
  await Promise.all([
    walletAPI.account().then((res) => {
      const bal = res.data?.data?.balance
      if (bal !== undefined && bal !== null) homeBalance.value = String(bal)
    }).catch(() => undefined),
    userProfileStore.loadProfile().catch(() => undefined),
    userProfileStore.loadRecentOrders(1).catch(() => undefined),
    userProfileStore.loadMemberLevels().catch(() => undefined),
  ])
}

onMounted(async () => {
  await Promise.all([loadBanners(), loadPosts(), loadHomeUserSnapshot()])
  const ann = appStore.config?.announcement as HomeAnnouncement | undefined
  if (ann && shouldShow(ann)) {
    activeAnnouncement.value = ann
    announcementVisible.value = true
  }
})

onUnmounted(() => {
  stopHeroAutoPlay()
})
</script>
