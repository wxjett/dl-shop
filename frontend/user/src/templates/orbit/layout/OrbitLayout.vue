<template>
  <div class="orbit-scope">
    <!-- Auth pages: standalone centered stage without sidebar/topbar -->
    <div v-if="isAuthRoute" class="orbit-auth-stage">
      <slot />
    </div>

    <!-- Main Workspace App Shell -->
    <div v-else class="flex min-h-dvh w-full">
      <!-- ==================== DESKTOP PERSISTENT LEFT SIDEBAR (lg+) ==================== -->
      <aside
        class="sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-[var(--oc-line)] bg-[var(--oc-rail-bg)] transition-[width,padding] duration-200 select-none lg:flex"
        :class="sidebarCollapsed ? 'w-[68px] px-2.5 py-4' : 'w-[232px] px-3.5 py-[18px]'"
        :aria-label="t('nav.home')"
      >
        <!-- Brand + Collapse Toggle -->
        <div
          class="flex min-h-[40px] items-center gap-2"
          :class="sidebarCollapsed ? 'flex-col justify-center gap-1.5 px-0' : 'justify-between px-1'"
        >
          <RouterLink
            to="/"
            class="inline-flex min-w-0 items-center gap-2.5"
            :title="brandSiteName"
          >
            <img
              v-if="brandLogo"
              :src="brandLogo"
              :alt="brandSiteName"
              class="h-8 max-w-[132px] shrink-0 object-contain"
              :class="sidebarCollapsed && 'max-w-[34px]'"
            />
            <span
              v-else
              class="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-[var(--oc-obsidian)] text-[14px] font-extrabold tracking-tight text-[var(--oc-volt)] shadow-[inset_0_0_0_1px_rgba(52,191,38,0.28)]"
            >
              {{ brandInitial }}
            </span>
            <span v-if="!sidebarCollapsed" class="flex min-w-0 flex-col">
              <strong class="truncate text-[15px] font-bold leading-tight tracking-[-0.025em] text-[var(--oc-ink)]">
                {{ brandSiteName }}
              </strong>
            </span>
          </RouterLink>

          <button
            type="button"
            class="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[var(--oc-muted)] transition-colors hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]"
            :aria-label="sidebarCollapsed ? t('orbit.nav.expandSidebar') : t('orbit.nav.collapseSidebar')"
            :title="sidebarCollapsed ? t('orbit.nav.expandSidebar') : t('orbit.nav.collapseSidebar')"
            @click="toggleSidebar"
          >
            <PanelLeft class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <!-- Navigation Groups (Bottom intentionally clean: account controls live in top-right) -->
        <nav class="mt-5 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-0.5">
          <!-- Primary Storefront Group (Exact ordered items) -->
          <div class="flex flex-col gap-1">
            <h2
              v-if="!sidebarCollapsed"
              class="mb-1 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--oc-muted)]"
            >
              {{ t('orbit.nav.storeGroup') }}
            </h2>

            <!-- 1. 首页 -->
            <RouterLink
              to="/"
              class="orbit-nav-item"
              :class="[
                isHomeActive && 'is-active',
                sidebarCollapsed && 'justify-center px-0',
              ]"
              :title="sidebarCollapsed ? t('nav.home') : undefined"
            >
              <Home class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ t('nav.home') }}</span>
            </RouterLink>

            <!-- 2. 商品中心（列表模式下首页即商品列表，与原版 useNavConfig 一致自动隐藏） -->
            <RouterLink
              v-if="!isListMode"
              to="/products"
              class="orbit-nav-item"
              :class="[
                isProductsActive && 'is-active',
                sidebarCollapsed && 'justify-center px-0',
              ]"
              :title="sidebarCollapsed ? t('nav.products') : undefined"
            >
              <LayoutGrid class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ t('nav.products') }}</span>
            </RouterLink>

            <!-- 3. 卡密兑换（空链接占位） -->
            <button
              type="button"
              class="orbit-nav-item opacity-75"
              :class="sidebarCollapsed && 'justify-center px-0'"
              :title="sidebarCollapsed ? t('orbit.nav.cardRedeem') : undefined"
              @click="onRedeemPlaceholderClick"
            >
              <CreditCard class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ t('orbit.nav.cardRedeem') }}</span>
              <span
                v-if="!sidebarCollapsed"
                class="ml-auto rounded-full bg-[var(--oc-muted-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--oc-muted)]"
              >
                {{ t('orbit.nav.placeholderTag') }}
              </span>
            </button>

            <!-- 4. 推广返利（跟随后台开关，未登录走原版路由守卫） -->
            <RouterLink
              v-if="showAffiliateNav"
              to="/me/affiliate"
              class="orbit-nav-item"
              :class="[
                isAffiliateActive && 'is-active',
                sidebarCollapsed && 'justify-center px-0',
              ]"
              :title="sidebarCollapsed ? t('personalCenter.tabs.affiliate') : undefined"
            >
              <Megaphone class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ t('personalCenter.tabs.affiliate') }}</span>
            </RouterLink>

            <!-- 5. 游客查单（仅未登录显示） -->
            <RouterLink
              v-if="!userAuthStore.isAuthenticated"
              to="/guest/orders"
              class="orbit-nav-item"
              :class="[
                isGuestOrdersActive && 'is-active',
                sidebarCollapsed && 'justify-center px-0',
              ]"
              :title="sidebarCollapsed ? t('navbar.guestOrders') : undefined"
            >
              <ClipboardList class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
              <span v-if="!sidebarCollapsed" class="truncate">{{ t('navbar.guestOrders') }}</span>
            </RouterLink>
          </div>

          <!-- Secondary Group: Backend nav_config (Notice / Blog / About / Custom links) -->
          <div v-if="secondaryNavItems.length > 0" class="flex flex-col gap-1">
            <h2
              v-if="!sidebarCollapsed"
              class="mb-1 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--oc-muted)]"
            >
              {{ t('orbit.nav.moreGroup') }}
            </h2>
            <template v-for="item in secondaryNavItems" :key="item.key">
              <RouterLink
                v-if="item.type === 'route'"
                :to="item.path"
                class="orbit-nav-item"
                :class="[
                  isPathActive(item.path) && 'is-active',
                  sidebarCollapsed && 'justify-center px-0',
                ]"
                :title="sidebarCollapsed ? item.label : undefined"
              >
                <component :is="item.icon" class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                <span v-if="!sidebarCollapsed" class="truncate">{{ item.label }}</span>
              </RouterLink>
              <a
                v-else
                :href="item.path"
                :target="item.target"
                rel="noopener noreferrer"
                class="orbit-nav-item"
                :class="sidebarCollapsed && 'justify-center px-0'"
                :title="sidebarCollapsed ? item.label : undefined"
              >
                <component :is="item.icon" class="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                <span v-if="!sidebarCollapsed" class="truncate">{{ item.label }}</span>
              </a>
            </template>
          </div>
        </nav>
      </aside>

      <!-- ==================== MAIN COLUMN ==================== -->
      <div class="flex min-w-0 flex-1 flex-col">
        <!-- DESKTOP STICKY FROSTED TOPBAR (lg+) -->
        <header
          class="sticky top-0 z-20 hidden h-[58px] items-center justify-between gap-3 border-b border-[var(--oc-line)] bg-[var(--oc-topbar-bg)] px-7 backdrop-blur-md lg:flex"
        >
          <!-- Breadcrumb -->
          <div class="flex min-w-0 items-center gap-2 text-[13px]">
            <RouterLink to="/" class="truncate text-[var(--oc-muted)] hover:text-[var(--oc-ink)]">
              {{ brandSiteName }}
            </RouterLink>
            <ChevronRight class="h-3.5 w-3.5 shrink-0 text-[var(--oc-subtle-ink)]" aria-hidden="true" />
            <strong class="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--oc-ink)]">
              {{ currentCrumbTitle }}
            </strong>
          </div>

          <!-- Right Pills (No search pill, no topbar balance pill; User dropdown with Personal Center / Orders / Profile / Logout) -->
          <div class="flex shrink-0 items-center gap-2">
            <!-- Multi-channel Contact Pill -->
            <template v-if="singleContactChannel">
              <a
                :href="singleContactChannel.href"
                :target="singleContactChannel.external ? '_blank' : undefined"
                rel="noopener noreferrer"
                class="oc-pill-btn"
              >
                <span class="oc-volt-dot" />
                <span>{{ t('orbit.topbar.contactSupport') }}</span>
              </a>
            </template>
            <Popover v-else-if="contactChannels.length > 1" v-model:open="contactPopoverOpen">
              <PopoverTrigger as-child>
                <button type="button" class="oc-pill-btn">
                  <span class="oc-volt-dot" />
                  <span>{{ t('orbit.topbar.contactSupport') }}</span>
                  <ChevronDown class="h-3.5 w-3.5 text-[var(--oc-muted)]" aria-hidden="true" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                class="w-[272px] rounded-[18px] border border-[var(--oc-line-strong)] bg-[var(--oc-surface)] p-2.5 shadow-[var(--oc-shadow-float)]"
              >
                <div class="mb-2 flex items-center justify-between border-b border-[var(--oc-line)] px-2 pb-2 pt-0.5">
                  <strong class="text-[13px] font-bold text-[var(--oc-ink)]">{{ t('orbit.topbar.contactSupport') }}</strong>
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--oc-pine)]">
                    <span class="oc-volt-dot h-1.5 w-1.5" />
                    {{ t('orbit.topbar.onlineSupport') }}
                  </span>
                </div>
                <div class="flex flex-col gap-1.5">
                  <a
                    v-for="ch in contactChannels"
                    :key="ch.key"
                    :href="ch.href"
                    :target="ch.external ? '_blank' : undefined"
                    rel="noopener noreferrer"
                    class="flex items-center gap-2.5 rounded-xl border border-transparent bg-[var(--oc-subtle)] px-2.5 py-2 transition-all hover:border-[var(--oc-line-strong)] hover:bg-[var(--oc-surface)]"
                    @click="contactPopoverOpen = false"
                  >
                    <span
                      class="grid h-8 w-8 shrink-0 place-items-center rounded-[10px]"
                      :class="ch.toneClass"
                    >
                      <component :is="ch.icon" class="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <strong class="block text-[13px] font-semibold leading-tight text-[var(--oc-ink)]">{{ ch.label }}</strong>
                      <small class="block truncate text-[11.5px] text-[var(--oc-muted)]">{{ ch.sub }}</small>
                    </span>
                    <ArrowUpRight class="h-3.5 w-3.5 shrink-0 text-[var(--oc-subtle-ink)]" aria-hidden="true" />
                  </a>
                </div>
              </PopoverContent>
            </Popover>

            <!-- Cart Pill -->
            <RouterLink
              to="/cart"
              class="oc-pill-btn"
              :aria-label="t('navbar.cart')"
              :title="t('navbar.cart')"
            >
              <ShoppingCart class="h-4 w-4" aria-hidden="true" />
              <span
                v-if="cartCount > 0"
                class="inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--oc-volt)] px-1.5 text-[10.5px] font-bold leading-none tabular-nums text-[var(--oc-volt-ink)]"
              >
                {{ cartCount > 99 ? '99+' : cartCount }}
              </span>
            </RouterLink>

            <!-- Theme Toggle -->
            <button
              type="button"
              class="oc-pill-btn is-icon"
              :aria-label="t('resellerConsole.common.toggleTheme')"
              @click="toggleTheme"
            >
              <Sun v-if="theme === 'dark'" class="h-4 w-4" aria-hidden="true" />
              <Moon v-else class="h-4 w-4" aria-hidden="true" />
            </button>

            <!-- Language Switcher -->
            <Popover v-model:open="langPopoverOpen">
              <PopoverTrigger as-child>
                <button
                  type="button"
                  class="oc-pill-btn"
                  :aria-label="t('navbar.selectLanguage')"
                >
                  <Languages class="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{{ currentLocaleLabel }}</span>
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                class="w-40 rounded-[14px] border border-[var(--oc-line-strong)] bg-[var(--oc-surface)] p-1.5 shadow-[var(--oc-shadow-float)]"
              >
                <div class="border-b border-[var(--oc-line)] px-2.5 pb-1.5 pt-1 text-[11px] font-semibold text-[var(--oc-muted)]">
                  {{ t('navbar.selectLanguage') }}
                </div>
                <div class="mt-1 space-y-0.5">
                  <button
                    v-for="lang in languages"
                    :key="lang.code"
                    type="button"
                    class="flex w-full items-center justify-between rounded-[9px] px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-[var(--oc-subtle)]"
                    :class="appStore.locale === lang.code ? 'font-semibold text-[var(--oc-pine)]' : 'text-[var(--oc-muted)]'"
                    @click="changeLanguage(lang.code)"
                  >
                    <span>{{ lang.name }}</span>
                    <span v-if="appStore.locale === lang.code" class="h-1.5 w-1.5 rounded-full bg-[var(--oc-volt)]" />
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            <!-- Top-Right Account Area: User Dropdown Pill (Logged-in) / Login Pill (Guest) -->
            <Popover v-if="userAuthStore.isAuthenticated" v-model:open="userMenuOpen">
              <PopoverTrigger as-child>
                <button
                  type="button"
                  class="inline-flex h-[34px] items-center gap-2 rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] pl-1 pr-2.5 text-[12.5px] font-semibold text-[var(--oc-ink)] transition-colors hover:border-[var(--oc-line-strong)]"
                >
                  <span class="grid h-[26px] w-[26px] place-items-center rounded-full bg-[var(--oc-obsidian)] text-[11.5px] font-bold text-[var(--oc-volt)] dark:bg-[var(--oc-volt-soft)] dark:text-[var(--oc-pine)]">
                    {{ userInitial }}
                  </span>
                  <span class="max-w-[110px] truncate">{{ userDisplayName }}</span>
                  <ChevronDown class="h-3.5 w-3.5 text-[var(--oc-muted)]" aria-hidden="true" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                class="w-[228px] rounded-[16px] border border-[var(--oc-line-strong)] bg-[var(--oc-surface)] p-2 shadow-[var(--oc-shadow-float)]"
              >
                <div class="mb-1.5 flex items-center gap-2.5 border-b border-[var(--oc-line)] px-2 pb-2.5 pt-1">
                  <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--oc-obsidian)] text-[12.5px] font-bold text-[var(--oc-volt)] dark:bg-[var(--oc-volt-soft)] dark:text-[var(--oc-pine)]">
                    {{ userInitial }}
                  </span>
                  <div class="min-w-0">
                    <strong class="block truncate text-[13px] font-semibold text-[var(--oc-ink)]">{{ userDisplayName }}</strong>
                    <small v-if="userEmail" class="block truncate text-[11.5px] text-[var(--oc-muted)]">{{ userEmail }}</small>
                  </div>
                </div>
                <div class="flex flex-col gap-0.5">
                  <RouterLink
                    to="/me"
                    class="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--oc-ink-2)] transition-colors hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]"
                    @click="userMenuOpen = false"
                  >
                    <User class="h-4 w-4 text-[var(--oc-muted)]" aria-hidden="true" />
                    <span>{{ t('navbar.personalCenter') }}</span>
                  </RouterLink>
                  <RouterLink
                    to="/me/orders"
                    class="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--oc-ink-2)] transition-colors hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]"
                    @click="userMenuOpen = false"
                  >
                    <ShoppingBag class="h-4 w-4 text-[var(--oc-muted)]" aria-hidden="true" />
                    <span>{{ t('personalCenter.tabs.orders') }}</span>
                  </RouterLink>
                  <RouterLink
                    to="/me/profile"
                    class="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] font-medium text-[var(--oc-ink-2)] transition-colors hover:bg-[var(--oc-subtle)] hover:text-[var(--oc-ink)]"
                    @click="userMenuOpen = false"
                  >
                    <Settings class="h-4 w-4 text-[var(--oc-muted)]" aria-hidden="true" />
                    <span>{{ t('personalCenter.tabs.profile') }}</span>
                  </RouterLink>
                  <div class="my-1 h-px bg-[var(--oc-line)]" />
                  <button
                    type="button"
                    class="flex h-9 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13px] font-medium text-[var(--oc-danger)] transition-colors hover:bg-[var(--oc-danger-soft)]"
                    @click="handleLogout"
                  >
                    <LogOut class="h-4 w-4" aria-hidden="true" />
                    <span>{{ t('navbar.logout') }}</span>
                  </button>
                </div>
              </PopoverContent>
            </Popover>

            <RouterLink
              v-else
              to="/auth/login"
              class="oc-btn oc-btn-obsidian oc-btn-sm"
            >
              {{ t('navbar.login') }}
            </RouterLink>
          </div>
        </header>

        <!-- ==================== MOBILE FROSTED TOPBAR (< lg) ==================== -->
        <header
          class="sticky top-0 z-20 flex h-[54px] items-center justify-between gap-2 border-b border-[var(--oc-line)] bg-[var(--oc-topbar-bg)] px-3.5 backdrop-blur-md lg:hidden"
        >
          <RouterLink to="/" class="inline-flex min-w-0 flex-1 items-center gap-2 pr-1">
            <img
              v-if="brandLogo"
              :src="brandLogo"
              :alt="brandSiteName"
              class="h-7 max-w-[100px] shrink-0 object-contain"
            />
            <span
              v-else
              class="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[var(--oc-obsidian)] text-[12px] font-extrabold text-[var(--oc-volt)]"
            >
              {{ brandInitial }}
            </span>
            <strong class="min-w-0 truncate text-[14.5px] font-bold tracking-[-0.02em] text-[var(--oc-ink)]">
              {{ mobileHeaderTitle }}
            </strong>
          </RouterLink>

          <div class="flex shrink-0 items-center gap-1.5">
            <!-- Chat Bubble Contact Support Button -->
            <template v-if="singleContactChannel">
              <a
                :href="singleContactChannel.href"
                :target="singleContactChannel.external ? '_blank' : undefined"
                rel="noopener noreferrer"
                class="relative grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink-2)]"
                :aria-label="t('orbit.topbar.contactSupport')"
              >
                <span class="absolute right-[5px] top-[5px] h-1.5 w-1.5 rounded-full bg-[var(--oc-volt)] ring-2 ring-[var(--oc-surface)]" />
                <MessageCircle class="h-[15px] w-[15px]" aria-hidden="true" />
              </a>
            </template>
            <button
              v-else-if="contactChannels.length > 1"
              type="button"
              class="relative grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink-2)]"
              :aria-label="t('orbit.topbar.contactSupport')"
              @click="mobileSheet = 'contact'"
            >
              <span class="absolute right-[5px] top-[5px] h-1.5 w-1.5 rounded-full bg-[var(--oc-volt)] ring-2 ring-[var(--oc-surface)]" />
              <MessageCircle class="h-[15px] w-[15px]" aria-hidden="true" />
            </button>

            <!-- Cart Circle Button (Topbar, since bottom bar omits Cart) -->
            <RouterLink
              to="/cart"
              class="relative grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink-2)]"
              :class="route.name === 'cart' && '!border-[var(--oc-pine)] !bg-[var(--oc-volt-soft)] !text-[var(--oc-pine)]'"
              :aria-label="t('navbar.cart')"
            >
              <ShoppingCart class="h-[15px] w-[15px]" aria-hidden="true" />
              <span
                v-if="cartCount > 0"
                class="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full border-[1.5px] border-[var(--oc-surface)] bg-[var(--oc-volt)] px-1 text-[9.5px] font-extrabold leading-none tabular-nums text-[var(--oc-volt-ink)]"
              >
                {{ cartCount > 99 ? '99+' : cartCount }}
              </span>
            </RouterLink>

            <!-- Theme Toggle -->
            <button
              type="button"
              class="grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--oc-line)] bg-[var(--oc-surface)] text-[var(--oc-ink-2)]"
              :aria-label="t('resellerConsole.common.toggleTheme')"
              @click="toggleTheme"
            >
              <Sun v-if="theme === 'dark'" class="h-[15px] w-[15px]" aria-hidden="true" />
              <Moon v-else class="h-[15px] w-[15px]" aria-hidden="true" />
            </button>

            <!-- Pure Circle Avatar (No balance shown; taps directly into /me) -->
            <RouterLink
              v-if="userAuthStore.isAuthenticated"
              to="/me"
              class="grid h-[34px] w-[34px] place-items-center rounded-full bg-[var(--oc-obsidian)] text-[12.5px] font-extrabold text-[var(--oc-volt)] shadow-[inset_0_0_0_1.5px_rgba(52,191,38,0.38)] dark:bg-[var(--oc-volt-soft)] dark:text-[var(--oc-pine)]"
              :class="isPersonalActive && 'ring-2 ring-[var(--oc-volt)]'"
              :aria-label="t('navbar.personalCenter')"
            >
              {{ userInitial }}
            </RouterLink>
            <RouterLink
              v-else
              to="/auth/login"
              class="inline-flex h-8 items-center rounded-full bg-[var(--oc-solid-bg)] px-3 text-[12px] font-semibold text-[var(--oc-solid-ink)]"
            >
              {{ t('navbar.login') }}
            </RouterLink>
          </div>
        </header>

        <!-- ==================== MAIN CONTENT SLOT ==================== -->
        <main class="orbit-main-slot mx-auto flex w-full max-w-[1540px] flex-1 flex-col px-4 pb-24 pt-4 lg:px-7 lg:pb-10 lg:pt-6">
          <slot />
        </main>

        <!-- ==================== COMPACT WORKSPACE FOOTER ==================== -->
        <footer class="mx-auto w-full max-w-[1540px] border-t border-[var(--oc-line)] px-4 pb-24 pt-4 text-xs text-[var(--oc-muted)] lg:px-7 lg:pb-7">
          <div class="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:justify-start">
              <span>&copy; {{ currentYear }} {{ brandSiteName }}. {{ t('footer.rights') }}</span>
              <a
                href="https://github.com/dujiao-next"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 transition-colors hover:text-[var(--oc-ink)]"
              >
                <Github class="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dujiao-Next</span>
              </a>
            </div>
            <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-end">
              <RouterLink to="/privacy" class="transition-colors hover:text-[var(--oc-ink)]">
                {{ t('footer.privacy') }}
              </RouterLink>
              <RouterLink to="/terms" class="transition-colors hover:text-[var(--oc-ink)]">
                {{ t('footer.terms') }}
              </RouterLink>
              <a
                v-for="link in footerLinks"
                :key="link.name"
                :href="link.url || 'javascript:void(0)'"
                :target="link.url ? '_blank' : undefined"
                rel="noopener noreferrer"
                class="transition-colors hover:text-[var(--oc-ink)]"
              >
                {{ link.name }}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>

    <!-- ==================== MOBILE FLOATING GLASS PILL TABBAR (Plan 2: 首页 · 卡密兑换 · 返利 · 更多) ==================== -->
    <nav
      v-if="!isAuthRoute && route.name !== 'product-detail'"
      class="orbit-mobile-tabbar fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-4 right-4 z-40 mx-auto grid max-w-[460px] rounded-[26px] p-1.5 lg:hidden"
      :class="showAffiliateNav ? 'grid-cols-4' : 'grid-cols-3 max-w-[340px]'"
      :aria-label="t('nav.home')"
    >
      <RouterLink
        to="/"
        class="flex h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10.5px] font-semibold transition-colors"
        :class="isHomeActive ? 'bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]' : 'text-[var(--oc-muted)]'"
      >
        <Home class="h-[17px] w-[17px]" aria-hidden="true" />
        <span>{{ t('bottomNav.home') }}</span>
      </RouterLink>

      <button
        type="button"
        class="relative flex h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10.5px] font-semibold text-[var(--oc-muted)] opacity-75 transition-colors"
        :title="t('orbit.nav.redeemComingSoon')"
        @click="onRedeemPlaceholderClick"
      >
        <CreditCard class="h-[17px] w-[17px]" aria-hidden="true" />
        <span>{{ t('orbit.nav.cardRedeem') }}</span>
        <span class="absolute right-1.5 top-1 rounded-full bg-[var(--oc-muted-surface)] px-1 text-[8px] leading-[12px] font-bold text-[var(--oc-muted)]">
          {{ t('orbit.nav.placeholderTag') }}
        </span>
      </button>

      <RouterLink
        v-if="showAffiliateNav"
        to="/me/affiliate"
        class="flex h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10.5px] font-semibold transition-colors"
        :class="isAffiliateActive ? 'bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]' : 'text-[var(--oc-muted)]'"
      >
        <Megaphone class="h-[17px] w-[17px]" aria-hidden="true" />
        <span>{{ t('orbit.nav.affiliateShort') }}</span>
      </RouterLink>

      <button
        type="button"
        class="flex h-[46px] flex-col items-center justify-center gap-0.5 rounded-[20px] text-[10.5px] font-semibold text-[var(--oc-muted)] transition-colors"
        :class="mobileSheet === 'more' && 'bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]'"
        @click="mobileSheet = 'more'"
      >
        <Ellipsis class="h-[17px] w-[17px]" aria-hidden="true" />
        <span>{{ t('navbar.more') }}</span>
      </button>
    </nav>

    <!-- ==================== MOBILE ORBIT BOTTOM SHEETS (More Drawer / Contact Channels) ==================== -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="mobileSheet"
          class="fixed inset-0 z-[70] flex items-end overscroll-none bg-black/50 backdrop-blur-[3px] lg:hidden"
          @click="mobileSheet = null"
          @touchmove.self.prevent
        >
          <div
            role="dialog"
            aria-modal="true"
            class="max-h-[80dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] border-t border-[var(--oc-line-strong)] bg-[var(--oc-surface)] px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-2.5 text-[var(--oc-ink)] shadow-[0_-16px_40px_rgba(0,0,0,0.22)]"
            @click.stop
          >
            <div class="mx-auto mb-2.5 h-1 w-9 rounded-full bg-[var(--oc-line-strong)]" />

            <!-- Contact Channels Sheet -->
            <template v-if="mobileSheet === 'contact'">
              <div class="mb-3 flex items-center justify-between">
                <strong class="text-[15px] font-bold">{{ t('orbit.topbar.contactSupport') }}</strong>
                <button
                  type="button"
                  class="grid h-7 w-7 place-items-center rounded-full bg-[var(--oc-subtle)] text-[var(--oc-muted)]"
                  @click="mobileSheet = null"
                >
                  <X class="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div class="flex flex-col gap-2">
                <a
                  v-for="ch in contactChannels"
                  :key="ch.key"
                  :href="ch.href"
                  :target="ch.external ? '_blank' : undefined"
                  rel="noopener noreferrer"
                  class="flex items-center gap-3 rounded-[14px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3 py-2.5"
                  @click="mobileSheet = null"
                >
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]" :class="ch.toneClass">
                    <component :is="ch.icon" class="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <strong class="block text-[13.5px] font-semibold leading-tight">{{ ch.label }}</strong>
                    <small class="block truncate text-[11.5px] text-[var(--oc-muted)]">{{ ch.sub }}</small>
                  </span>
                  <ArrowUpRight class="h-4 w-4 shrink-0 text-[var(--oc-subtle-ink)]" aria-hidden="true" />
                </a>
              </div>
            </template>

            <!-- More Navigation Sheet (No duplicate Contact Support here!) -->
            <template v-else-if="mobileSheet === 'more'">
              <div class="mb-3 flex items-center justify-between">
                <strong class="text-[15px] font-bold">{{ t('orbit.mobile.moreTitle') }}</strong>
                <button
                  type="button"
                  class="grid h-7 w-7 place-items-center rounded-full bg-[var(--oc-subtle)] text-[var(--oc-muted)]"
                  @click="mobileSheet = null"
                >
                  <X class="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div class="space-y-4">
                <div>
                  <div class="mb-2 text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--oc-muted)]">
                    {{ t('orbit.nav.storeGroup') }}
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <RouterLink
                      v-if="!isListMode"
                      to="/products"
                      class="flex items-center gap-2 rounded-[13px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3 py-2.5 text-[13px] font-semibold"
                      @click="mobileSheet = null"
                    >
                      <LayoutGrid class="h-4 w-4 shrink-0 text-[var(--oc-pine)]" aria-hidden="true" />
                      <span class="truncate">{{ t('nav.products') }}</span>
                    </RouterLink>

                    <RouterLink
                      v-if="!userAuthStore.isAuthenticated"
                      to="/guest/orders"
                      class="flex items-center gap-2 rounded-[13px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3 py-2.5 text-[13px] font-semibold"
                      @click="mobileSheet = null"
                    >
                      <ClipboardList class="h-4 w-4 shrink-0 text-[var(--oc-pine)]" aria-hidden="true" />
                      <span class="truncate">{{ t('navbar.guestOrders') }}</span>
                    </RouterLink>

                    <template v-for="item in secondaryNavItems" :key="item.key">
                      <RouterLink
                        v-if="item.type === 'route'"
                        :to="item.path"
                        class="flex items-center gap-2 rounded-[13px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3 py-2.5 text-[13px] font-semibold"
                        @click="mobileSheet = null"
                      >
                        <component :is="item.icon" class="h-4 w-4 shrink-0 text-[var(--oc-pine)]" aria-hidden="true" />
                        <span class="truncate">{{ item.label }}</span>
                      </RouterLink>
                      <a
                        v-else
                        :href="item.path"
                        :target="item.target"
                        rel="noopener noreferrer"
                        class="flex items-center gap-2 rounded-[13px] border border-[var(--oc-line)] bg-[var(--oc-subtle)] px-3 py-2.5 text-[13px] font-semibold"
                        @click="mobileSheet = null"
                      >
                        <component :is="item.icon" class="h-4 w-4 shrink-0 text-[var(--oc-pine)]" aria-hidden="true" />
                        <span class="truncate">{{ item.label }}</span>
                      </a>
                    </template>
                  </div>
                </div>

                <div>
                  <div class="mb-2 text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--oc-muted)]">
                    {{ t('navbar.selectLanguage') }}
                  </div>
                  <div class="grid grid-cols-3 gap-2">
                    <button
                      v-for="lang in languages"
                      :key="lang.code"
                      type="button"
                      class="h-9 rounded-[10px] border text-[12.5px] font-semibold transition-colors"
                      :class="appStore.locale === lang.code
                        ? 'border-[var(--oc-active-bg)] bg-[var(--oc-active-bg)] text-[var(--oc-active-ink)]'
                        : 'border-[var(--oc-line)] bg-[var(--oc-subtle)] text-[var(--oc-ink-2)]'"
                      @click="changeLanguage(lang.code)"
                    >
                      {{ lang.name }}
                    </button>
                  </div>
                </div>

                <div
                  v-if="userAuthStore.isAuthenticated"
                  class="flex items-center justify-between border-t border-[var(--oc-line)] pt-3"
                >
                  <div class="min-w-0">
                    <div class="truncate text-[13px] font-bold">{{ userDisplayName }}</div>
                    <div v-if="userEmail" class="truncate text-[11.5px] text-[var(--oc-muted)]">{{ userEmail }}</div>
                  </div>
                  <button
                    type="button"
                    class="rounded-full bg-[var(--oc-danger-soft)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--oc-danger)]"
                    @click="handleLogout"
                  >
                    {{ t('navbar.logout') }}
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>

    <BackToTop v-if="!isAuthRoute" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Ellipsis,
  Github,
  Headphones,
  Home,
  Languages,
  LayoutGrid,
  LogOut,
  Mail,
  Megaphone,
  MessageCircle,
  Moon,
  PanelLeft,
  Send,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-vue-next'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import BackToTop from '../../../components/BackToTop.vue'
import { useAppStore } from '../../../stores/app'
import { useCartStore } from '../../../stores/cart'
import { useUserAuthStore } from '../../../stores/userAuth'
import { useUserProfileStore } from '../../../stores/userProfile'
import { useNavConfig } from '../../../composables/useNavConfig'
import { useFooterConfig } from '../../../composables/useFooterConfig'
import { useTheme } from '../../../utils/theme'
import { isAffiliateAvailableOnSite } from '../../../utils/tenantFeature'
import { toast } from '../../../composables/useToast'
import '../styles/orbit.css'

const { t } = useI18n()
const route = useRoute()
const appStore = useAppStore()
const cartStore = useCartStore()
const userAuthStore = useUserAuthStore()
const userProfileStore = useUserProfileStore()
const { theme, toggleTheme } = useTheme()
const { isListMode, secondaryNavItems } = useNavConfig()
const {
  currentYear,
  brandSiteName,
  brandInitial,
  brandLogo,
  contact,
  footerLinks,
} = useFooterConfig()

const SIDEBAR_STORAGE_KEY = 'orbit.sidebar.collapsed'
const sidebarCollapsed = ref(false)
const contactPopoverOpen = ref(false)
const langPopoverOpen = ref(false)
const userMenuOpen = ref(false)
const mobileSheet = ref<'contact' | 'more' | null>(null)
let lockedScrollY: number | null = null

const lockBodyScroll = () => {
  if (typeof window === 'undefined' || lockedScrollY !== null) return
  lockedScrollY = window.scrollY
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
  document.body.style.position = 'fixed'
  document.body.style.top = `-${lockedScrollY}px`
  document.body.style.left = '0'
  document.body.style.right = '0'
  document.body.style.width = '100%'
}

const unlockBodyScroll = () => {
  if (typeof window === 'undefined' || lockedScrollY === null) return
  const restoreY = lockedScrollY
  lockedScrollY = null
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
  document.body.style.position = ''
  document.body.style.top = ''
  document.body.style.left = ''
  document.body.style.right = ''
  document.body.style.width = ''
  window.scrollTo({ top: restoreY, left: 0, behavior: 'auto' })
}

const onWindowKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && mobileSheet.value !== null) {
    mobileSheet.value = null
  }
}

const AUTH_ROUTE_NAMES = new Set([
  'user-login',
  'user-register',
  'user-forgot',
  'user-telegram-callback',
  'user-google-callback',
])

const isAuthRoute = computed(() => AUTH_ROUTE_NAMES.has(String(route.name || '')))

const showAffiliateNav = computed(
  () => Boolean(appStore.config?.affiliate?.enabled) && isAffiliateAvailableOnSite(appStore.isResellerTenant),
)

const isHomeActive = computed(() => route.name === 'home')
const isProductsActive = computed(() => ['products', 'category-products', 'product-detail'].includes(String(route.name || '')))
const isAffiliateActive = computed(() => route.name === 'personal-center-affiliate')
const isGuestOrdersActive = computed(() => ['guest-orders', 'guest-order-detail'].includes(String(route.name || '')))
const isPersonalActive = computed(() => route.path.startsWith('/me') && !isAffiliateActive.value)

const isPathActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const cartCount = computed(() => cartStore.totalItems)

const userDisplayName = computed(() => {
  const name = userProfileStore.profile?.nickname || userAuthStore.user?.nickname || userProfileStore.profile?.email || userAuthStore.user?.email || ''
  return String(name).trim() || t('navbar.personalCenter')
})

const userEmail = computed(() => {
  return String(userProfileStore.profile?.email || userAuthStore.user?.email || '').trim()
})

const userInitial = computed(() => {
  const source = userDisplayName.value
  return Array.from(source)[0]?.toUpperCase() || 'U'
})

const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' },
]

const currentLocaleLabel = computed(() => {
  if (appStore.locale === 'en-US') return 'EN'
  return appStore.locale === 'zh-TW' ? '繁' : '简'
})

interface ContactChannel {
  key: string
  label: string
  sub: string
  href: string
  external: boolean
  icon: Component
  toneClass: string
}

const contactChannels = computed<ContactChannel[]>(() => {
  const c = contact.value
  if (!c) return []
  const list: ContactChannel[] = []
  if (c.telegram) {
    list.push({
      key: 'telegram',
      label: 'Telegram',
      sub: c.telegram.replace(/^https?:\/\//i, ''),
      href: c.telegram,
      external: true,
      icon: Send,
      toneClass: 'bg-[var(--oc-cobalt-soft)] text-[var(--oc-cobalt)]',
    })
  }
  if (c.whatsapp) {
    list.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      sub: t('orbit.topbar.whatsappSub'),
      href: c.whatsapp,
      external: true,
      icon: MessageCircle,
      toneClass: 'bg-[var(--oc-volt-soft)] text-[var(--oc-pine)]',
    })
  }
  if (c.email) {
    list.push({
      key: 'email',
      label: t('footer.email'),
      sub: c.email,
      href: `mailto:${c.email}`,
      external: false,
      icon: Mail,
      toneClass: 'bg-[var(--oc-amber-soft)] text-[var(--oc-amber)]',
    })
  }
  if (c.support_url) {
    list.push({
      key: 'support',
      label: t('footer.supportUrl'),
      sub: t('orbit.topbar.supportUrlSub'),
      href: c.support_url,
      external: /^https?:\/\//i.test(c.support_url),
      icon: Headphones,
      toneClass: 'bg-[var(--oc-muted-surface)] text-[var(--oc-ink)]',
    })
  }
  return list
})

const singleContactChannel = computed<ContactChannel | null>(() =>
  contactChannels.value.length === 1 ? (contactChannels.value[0] ?? null) : null,
)

const currentCrumbTitle = computed(() => {
  const name = String(route.name || '')
  if (name === 'home') return t('nav.home')
  if (name === 'products' || name === 'category-products' || name === 'product-detail') return t('nav.products')
  if (name === 'personal-center-affiliate') return t('personalCenter.tabs.affiliate')
  if (name.startsWith('personal-center')) return t('navbar.personalCenter')
  if (name === 'guest-orders' || name === 'guest-order-detail') return t('navbar.guestOrders')
  if (name === 'cart') return t('navbar.cart')
  if (name === 'checkout') return t('checkout.title')
  if (name === 'payment') return t('payment.title')
  if (name === 'notice') return t('nav.notice')
  if (name === 'blog' || name === 'blog-detail') return t('nav.blog')
  if (name === 'about') return t('nav.about')
  if (name === 'order-detail' || name === 'recharge-order-detail') return t('personalCenter.tabs.orders')
  return brandSiteName.value
})

const mobileHeaderTitle = computed(() => {
  if (route.name === 'home') return brandSiteName.value
  return currentCrumbTitle.value
})

const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarCollapsed.value ? '1' : '0')
  } catch {
    /* ignore storage errors */
  }
}

const changeLanguage = (code: string) => {
  appStore.setLocale(code)
  langPopoverOpen.value = false
}

const onRedeemPlaceholderClick = () => {
  toast.info(t('orbit.nav.redeemComingSoon'))
}

const handleLogout = () => {
  userMenuOpen.value = false
  mobileSheet.value = null
  userAuthStore.logout()
}

watch(
  () => userAuthStore.isAuthenticated,
  (authed) => {
    if (authed && !userProfileStore.profile) {
      void userProfileStore.loadProfile()
    }
  },
  { immediate: true },
)

watch(
  () => route.fullPath,
  () => {
    mobileSheet.value = null
    userMenuOpen.value = false
    contactPopoverOpen.value = false
  },
)

watch(
  mobileSheet,
  (sheet) => {
    if (sheet !== null) {
      lockBodyScroll()
    } else {
      unlockBodyScroll()
    }
  },
)

onMounted(() => {
  document.body.classList.add('orbit-tokens')
  window.addEventListener('keydown', onWindowKeydown)
  try {
    const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY)
    if (saved === '1' || saved === '0') {
      sidebarCollapsed.value = saved === '1'
    } else if (window.innerWidth >= 1024 && window.innerWidth < 1280) {
      // 小屏桌面（1024–1279px）未手动设置时默认收起左栏，为商品区释放更多宽度
      sidebarCollapsed.value = true
    }
  } catch {
    /* ignore */
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  unlockBodyScroll()
  document.body.classList.remove('orbit-tokens')
})
</script>
