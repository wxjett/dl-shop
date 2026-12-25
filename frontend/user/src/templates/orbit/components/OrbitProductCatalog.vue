<template>
  <div ref="rootRef" class="orbit-catalog-root flex flex-col gap-5">
    <!-- ==================== FILTER TOOLBAR (Desktop: Search + Horizontal Category Pills; Mobile: Search + Category Toggle) ==================== -->
    <section class="flex flex-col gap-2.5" :aria-label="t('products.categoryLabel')">
      <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3">
        <!-- Search Input + Mobile Category Toggle -->
        <div class="flex items-center gap-2 lg:w-[272px] lg:shrink-0 xl:w-[300px]">
          <div class="relative min-w-0 flex-1">
            <Search
              class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--oc-muted)]"
              aria-hidden="true"
            />
            <input
              v-model="searchQuery"
              type="search"
              class="orbit-catalog-search h-10 w-full rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] pl-10 pr-9 text-[13.5px] text-[var(--oc-ink)] shadow-[var(--oc-shadow-card)] transition-colors placeholder:text-[var(--oc-muted)] focus:border-[color-mix(in_srgb,var(--oc-pine)_48%,var(--oc-line))] focus:outline-none focus:ring-2 focus:ring-[var(--oc-volt-soft)]"
              :placeholder="t('products.searchPlaceholder')"
              :aria-label="t('products.searchPlaceholder')"
              @keydown.enter="onSearch"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute inset-y-0 right-3 flex items-center text-[var(--oc-muted)] transition-colors hover:text-[var(--oc-ink)]"
              :aria-label="t('products.clearFilters')"
              @click="clearSearch"
            >
              <X class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <!-- Mobile Category Dropdown Button -->
          <button
            type="button"
            class="inline-flex h-10 max-w-[44%] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
            :class="selectedCategory
              ? 'border-[var(--oc-active-bg)] bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]'
              : 'border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink)] shadow-[var(--oc-shadow-card)]'"
            :aria-expanded="railOpen"
            @click="railOpen = !railOpen"
          >
            <span class="truncate">{{ selectedName || t('products.categoryLabel') }}</span>
            <ChevronDown
              class="h-4 w-4 shrink-0 transition-transform"
              :class="railOpen && 'rotate-180'"
              aria-hidden="true"
            />
          </button>
        </div>

        <!-- Desktop Horizontal Category Pills (Beside Search Box) -->
        <nav
          class="hidden min-w-0 flex-1 flex-wrap items-center gap-2 lg:flex"
          :aria-label="t('products.categoryLabel')"
        >
          <button
            type="button"
            :class="desktopPillClass(selectedCategory === null)"
            :aria-pressed="selectedCategory === null"
            @click="pickCategory(null)"
          >
            <LayoutGrid v-if="hasCategoryIcons" class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{{ t('products.allCategories') }}</span>
          </button>

          <button
            v-for="group in categoryGroups"
            :key="group.id"
            type="button"
            :class="desktopPillClass(activeGroup?.id === group.id)"
            :aria-pressed="activeGroup?.id === group.id"
            @click="pickCategory(group.id)"
          >
            <img
              v-if="group.icon"
              :src="getImageUrl(group.icon)"
              alt=""
              loading="lazy"
              class="h-4 w-4 shrink-0 rounded-full object-cover"
            />
            <span class="max-w-[160px] truncate">{{ getLocalizedText(group.name) }}</span>
          </button>
        </nav>
      </div>

      <!-- Desktop Sub-Category Pills Row (Shown only when active primary category has children) -->
      <div
        v-if="activeGroup?.children.length"
        class="hidden flex-wrap items-center gap-1.5 rounded-[14px] border border-[var(--oc-line)] bg-[var(--oc-surface)] px-3 py-2 lg:flex"
      >
        <button
          type="button"
          class="inline-flex h-7 items-center rounded-full px-3 text-[12.5px] font-medium transition-colors"
          :class="selectedCategory === activeGroup.id
            ? 'bg-[var(--oc-volt-soft)] font-semibold text-[var(--oc-pine)]'
            : 'text-[var(--oc-muted)] hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]'"
          :aria-pressed="selectedCategory === activeGroup.id"
          @click="pickCategory(activeGroup.id)"
        >
          {{ t('products.allCategories') }}
        </button>
        <button
          v-for="child in activeGroup.children"
          :key="child.id"
          type="button"
          class="inline-flex h-7 max-w-[200px] items-center truncate rounded-full px-3 text-[12.5px] font-medium transition-colors"
          :class="selectedCategory === child.id
            ? 'bg-[var(--oc-volt-soft)] font-semibold text-[var(--oc-pine)]'
            : 'text-[var(--oc-muted)] hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]'"
          :aria-pressed="selectedCategory === child.id"
          @click="pickCategory(child.id)"
        >
          {{ getLocalizedText(child.name) }}
        </button>
      </div>

      <!-- Mobile Expandable Category Panel -->
      <nav
        v-if="railOpen"
        class="grid grid-cols-2 gap-1 rounded-[20px] border border-[var(--oc-line)] bg-[var(--oc-surface)] p-2 shadow-[var(--oc-shadow-card)] lg:hidden"
        :aria-label="t('products.categoryLabel')"
      >
        <button
          type="button"
          :class="mobileRailClass(selectedCategory === null)"
          :aria-pressed="selectedCategory === null"
          @click="pickCategory(null)"
        >
          <LayoutGrid v-if="hasCategoryIcons" class="h-4 w-4 shrink-0" aria-hidden="true" />
          <span class="truncate">{{ t('products.allCategories') }}</span>
        </button>
        <template v-for="group in categoryGroups" :key="group.id">
          <button
            type="button"
            :class="mobileRailClass(activeGroup?.id === group.id)"
            :aria-pressed="activeGroup?.id === group.id"
            @click="pickCategory(group.id)"
          >
            <img
              v-if="group.icon"
              :src="getImageUrl(group.icon)"
              alt=""
              loading="lazy"
              class="h-4 w-4 shrink-0 rounded-full object-cover"
            />
            <span v-else-if="hasCategoryIcons" class="h-4 w-4 shrink-0" />
            <span class="truncate">{{ getLocalizedText(group.name) }}</span>
          </button>
          <div
            v-if="activeGroup?.id === group.id && group.children.length"
            class="col-span-2 my-1 ml-4 flex flex-col gap-0.5 border-l border-[var(--oc-line-strong)] pl-2.5"
          >
            <button
              v-for="child in group.children"
              :key="child.id"
              type="button"
              class="h-8 truncate rounded-lg px-2.5 text-left text-[13px] transition-colors"
              :class="selectedCategory === child.id
                ? 'bg-[var(--oc-volt-soft)] font-semibold text-[var(--oc-pine)]'
                : 'text-[var(--oc-muted)] hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]'"
              :aria-pressed="selectedCategory === child.id"
              @click="pickCategory(child.id)"
            >
              {{ getLocalizedText(child.name) }}
            </button>
          </div>
        </template>
      </nav>
    </section>

    <!-- ==================== PRODUCT LIST / GRID ==================== -->
    <div class="orbit-catalog-stage min-w-0 flex-1">
      <div
        v-if="loading"
        :class="isList ? 'theme-float rounded-[22px] bg-card p-2 md:p-3' : gridClass"
        aria-hidden="true"
      >
        <template v-if="isList">
          <div v-for="i in 8" :key="i" class="flex items-center gap-3 px-2 py-2 md:px-3">
            <div class="h-12 w-12 shrink-0 rounded-xl theme-skeleton" />
            <div class="h-4 w-1/3 rounded theme-skeleton" />
            <div class="ml-auto h-5 w-20 rounded theme-skeleton" />
          </div>
        </template>
        <div v-for="i in 12" v-else :key="i" class="theme-float rounded-[22px] bg-card p-1.5">
          <div class="aspect-[16/10] rounded-2xl theme-skeleton" />
          <div class="space-y-2 px-2.5 pb-2 pt-3">
            <div class="h-4 w-full rounded theme-skeleton" />
            <div class="h-3 w-16 rounded theme-skeleton" />
            <div class="flex items-end justify-between pt-3">
              <div class="h-6 w-20 rounded theme-skeleton" />
              <div class="h-[34px] w-[34px] rounded-full theme-skeleton" />
            </div>
          </div>
        </div>
      </div>

      <template v-else-if="groups.length > 0">
        <!-- List Mode -->
        <template v-if="isList">
          <section
            v-for="group in groups"
            :key="group.categoryId ?? 'uncategorized'"
            class="theme-float mb-5 rounded-[22px] bg-card p-2 last:mb-0 md:p-3"
          >
            <div class="flex items-center gap-3 px-2 pb-2 pt-1.5 md:px-3 md:pt-2">
              <img
                v-if="group.categoryIcon"
                :src="getImageUrl(group.categoryIcon)"
                alt=""
                loading="lazy"
                class="h-8 w-8 shrink-0 rounded-[10px] object-cover"
              />
              <h2 class="min-w-0 truncate text-[17px] font-bold tracking-tight md:text-[19px]">
                {{ group.categoryName }}
              </h2>
              <span class="shrink-0 rounded-full bg-secondary px-2 text-xs font-semibold leading-[22px] tabular-nums text-muted-foreground">
                {{ group.products.length }}
              </span>
              <button
                v-if="group.categoryId && selectedCategory !== group.categoryId"
                type="button"
                class="theme-pill-link ml-auto"
                @click="selectCategory(group.categoryId)"
              >
                {{ t('home.featured.viewAll') }}
                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div
              class="hidden items-center gap-x-4 px-3 pb-2 text-xs text-muted-foreground"
              :class="rowColsClass"
              aria-hidden="true"
            >
              <span>{{ t('bottomNav.products') }}</span>
              <span>{{ t('productDetail.fulfillmentLabel') }}</span>
              <span>{{ t('quickBuy.stock') }}</span>
              <span class="text-right">{{ t('products.price') }}</span>
              <span />
            </div>
            <div class="flex flex-col gap-1.5">
              <ProductCard
                v-for="product in group.products"
                :key="product.id"
                :product="product"
                row
                @click="goToProduct"
                @quick-buy="openQuickBuy"
              />
            </div>
          </section>
        </template>

        <!-- Grid Mode (Preserves original Lead Card behavior when group size >= 7) -->
        <template v-else>
          <section
            v-for="group in groups"
            :key="group.categoryId ?? 'uncategorized'"
            class="mb-9 last:mb-0"
          >
            <div class="mb-4 flex items-center gap-3">
              <img
                v-if="group.categoryIcon"
                :src="getImageUrl(group.categoryIcon)"
                alt=""
                loading="lazy"
                class="h-9 w-9 shrink-0 rounded-[11px] object-cover"
              />
              <h2 class="min-w-0 truncate text-[19px] font-bold tracking-tight md:text-[22px]">
                {{ group.categoryName }}
              </h2>
              <button
                v-if="group.categoryId && selectedCategory !== group.categoryId"
                type="button"
                class="theme-pill-link ml-auto"
                @click="selectCategory(group.categoryId)"
              >
                {{ t('home.featured.viewAll') }}
                <ChevronRight class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div :class="gridClass">
              <ProductCard
                v-for="(product, index) in group.products"
                :key="product.id"
                :product="product"
                :lead="index === 0 && group.products.length >= LEAD_MIN_GROUP_SIZE"
                @click="goToProduct"
                @quick-buy="openQuickBuy"
              />
            </div>
          </section>
        </template>

        <PaginationNav
          :current-page="currentPage"
          :total-pages="totalPages"
          :loading="loading"
          compact
          :scroll-top="false"
          @change-page="changePage"
        />
      </template>

      <EmptyState
        v-else
        size="lg"
        :icon="(searchQuery || selectedCategory) ? 'search' : 'package'"
        :title="(searchQuery || selectedCategory) ? t('products.emptyFiltered') : t('products.empty')"
      >
        <template v-if="searchQuery || selectedCategory" #action>
          <Button variant="secondary" @click="clearSearch(); selectCategory(null)">
            {{ t('products.clearFilters') }}
          </Button>
        </template>
      </EmptyState>
    </div>

    <ProductQuickBuy
      v-if="quickBuyProduct"
      :product="quickBuyProduct"
      :visible="quickBuyVisible"
      @update:visible="quickBuyVisible = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ChevronDown, ChevronRight, LayoutGrid, Search, X } from 'lucide-vue-next'
import { getImageUrl } from '../../../utils/image'
import { useLocalized } from '../../../composables/useProduct'
import { useProductList } from '../../../composables/useProductList'
import { useProductListGroups } from '../../../composables/useProductListGroups'
import ProductCard, { rowColsClass } from '../../../components/ProductCard.vue'
import ProductQuickBuy from '../../../components/ProductQuickBuy.vue'
import PaginationNav from '../../../components/PaginationNav.vue'
import EmptyState from '../../../components/EmptyState.vue'
import { Button } from '@/components/ui/button'

const props = withDefaults(defineProps<{
  homeRouteName?: string
  layout?: 'grid' | 'list'
}>(), {
  homeRouteName: 'home',
  layout: 'grid',
})

const emit = defineEmits<{
  categoryName: [name: string]
}>()

const router = useRouter()
const { t } = useI18n()
const rootRef = ref<HTMLElement | null>(null)
const { getLocalizedText } = useLocalized()

const {
  loading,
  products,
  selectedCategory,
  searchQuery,
  currentPage,
  totalPages,
  categoryGroups,
  categoryMap,
  selectCategory,
  changePage,
  clearSearch,
  onSearch,
  initialize,
  cleanup,
} = useProductList({
  pageSize: 24,
  homeRouteName: props.homeRouteName,
  getScrollTop: () => Math.max(0, (rootRef.value?.getBoundingClientRect().top ?? 0) + window.scrollY - 76),
})

const groups = useProductListGroups(products, categoryMap)
const isList = computed(() => props.layout === 'list')
const gridClass = 'grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
const LEAD_MIN_GROUP_SIZE = 7

const hasCategoryIcons = computed(() => categoryGroups.value.some((group) => group.icon))

const activeGroup = computed(() => {
  const id = selectedCategory.value
  if (!id) return undefined
  return categoryGroups.value.find((group) => group.id === id || group.children.some((child) => child.id === id))
})

const desktopPillClass = (active: boolean) => [
  'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
  active
    ? 'border-[var(--oc-active-border)] bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]'
    : 'border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink-2)] hover:border-[color-mix(in_srgb,var(--oc-pine)_35%,var(--oc-line))] hover:bg-[color-mix(in_srgb,var(--oc-volt-soft)_38%,var(--oc-surface))] hover:text-[var(--oc-ink)]',
]

const mobileRailClass = (active: boolean) => [
  'flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-[13.5px] font-medium transition-colors',
  active
    ? 'bg-[var(--oc-active-bg)] font-semibold text-[var(--oc-active-ink)]'
    : 'text-[var(--oc-muted)] hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]',
]

const selectedName = computed(() => {
  const category = selectedCategory.value ? categoryMap.value.get(selectedCategory.value) : undefined
  return category ? getLocalizedText(category.name) : ''
})
watch(selectedName, (name) => emit('categoryName', name))

const railOpen = ref(false)
const pickCategory = (id: number | null) => {
  selectCategory(id)
  railOpen.value = !!categoryGroups.value.find((group) => group.id === id)?.children.length
}
watch(activeGroup, (group) => {
  if (group?.children.length && selectedCategory.value === group.id) railOpen.value = true
})

const quickBuyProduct = ref<any>(null)
const quickBuyVisible = ref(false)
const openQuickBuy = (product: any) => {
  quickBuyProduct.value = product
  quickBuyVisible.value = true
}

const goToProduct = (slug: string) => {
  router.push(`/products/${slug}`)
}

onMounted(initialize)
onUnmounted(cleanup)
</script>

<style scoped>
.orbit-catalog-search::-webkit-search-cancel-button {
  display: none;
}
</style>
