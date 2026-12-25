<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <div class="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--oc-pine)]">
          CATALOG
        </div>
        <h1 class="mt-0.5 text-[24px] font-bold tracking-[-0.025em] text-[var(--oc-ink)]">
          {{ seoCategoryName || t('nav.products') }}
        </h1>
      </div>
    </div>

    <OrbitProductCatalog home-route-name="products" @category-name="seoCategoryName = $event" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '../../composables/usePageSeo'
import OrbitProductCatalog from './components/OrbitProductCatalog.vue'

const { t } = useI18n()
const route = useRoute()

const seoCategoryName = ref('')
usePageSeo({
  canonicalPath: () => route.path,
  title: () => {
    if (route.name === 'category-products') {
      return seoCategoryName.value || t('nav.products')
    }
    return t('nav.products')
  },
})
</script>
