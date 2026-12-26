<template>
  <div class="rdm-root" :data-host-mode="mode">
    <!-- Mobile Top 3-Tab Switcher (< 860px) -->
    <nav class="rdm-bento rdm-mobile-nav" role="tablist" :aria-label="copy.pageTitle">
      <button
        type="button"
        role="tab"
        class="rdm-mnav-btn"
        :class="{ 'is-active': activeTab === 'single' }"
        :aria-selected="activeTab === 'single'"
        @click="activeTab = 'single'"
      >
        <CreditCard :size="15" aria-hidden="true" />
        <span>{{ copy.tabSingle }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="rdm-mnav-btn"
        :class="{ 'is-active': activeTab === 'query' }"
        :aria-selected="activeTab === 'query'"
        @click="activeTab = 'query'"
      >
        <Search :size="15" aria-hidden="true" />
        <span>{{ copy.tabQuery }}</span>
      </button>
      <button
        type="button"
        role="tab"
        class="rdm-mnav-btn"
        :class="{ 'is-active': activeTab === 'help' }"
        :aria-selected="activeTab === 'help'"
        @click="activeTab = 'help'"
      >
        <HelpCircle :size="15" aria-hidden="true" />
        <span>{{ helpTabLabel }}</span>
      </button>
    </nav>

    <!-- Desktop Vertical Nav + Focused Right Workspace (Matches PersonalCenter.vue) -->
    <div class="rdm-layout">
      <!-- ==================== LEFT COLUMN: VERTICAL NAV + RECENT HISTORY ==================== -->
      <aside class="rdm-left-col">
        <nav class="rdm-bento rdm-vnav-card rdm-desktop-vnav" role="tablist" :aria-label="copy.pageTitle">
          <button
            type="button"
            role="tab"
            class="rdm-vnav-item"
            :class="{ 'is-active': activeTab === 'single' }"
            :aria-selected="activeTab === 'single'"
            @click="activeTab = 'single'"
          >
            <CreditCard :size="18" aria-hidden="true" />
            <span>{{ copy.tabSingle }}</span>
          </button>
          <button
            type="button"
            role="tab"
            class="rdm-vnav-item"
            :class="{ 'is-active': activeTab === 'query' }"
            :aria-selected="activeTab === 'query'"
            @click="activeTab = 'query'"
          >
            <Search :size="18" aria-hidden="true" />
            <span>{{ copy.tabQuery }}</span>
          </button>
          <button
            type="button"
            role="tab"
            class="rdm-vnav-item"
            :class="{ 'is-active': activeTab === 'help' }"
            :aria-selected="activeTab === 'help'"
            @click="activeTab = 'help'"
          >
            <HelpCircle :size="18" aria-hidden="true" />
            <span>{{ helpTabLabel }}</span>
          </button>
        </nav>

        <!-- Compact Local Masked Recent History -->
        <section class="rdm-bento rdm-hist-card">
          <div class="rdm-hist-head">
            <span>{{ copy.historyTitle }}</span>
            <button
              v-if="recentHistory.length > 0"
              type="button"
              class="rdm-text-btn"
              @click="handleClearHistory"
            >
              {{ copy.historyClearBtn }}
            </button>
          </div>
          <div v-if="recentHistory.length > 0" class="rdm-hist-list">
            <button
              v-for="item in recentHistory"
              :key="item.redeemNo"
              type="button"
              class="rdm-hist-row"
              @click="pickHistoryItem(item.redeemNo)"
            >
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
                <span class="rdm-mono" style="font-size:12px;font-weight:700;">{{ shortSuffix(item.cardMask) }}</span>
                <span class="rdm-badge" :class="`is-${item.status}`" style="font-size:10.5px;padding:1px 7px;">
                  {{ copy.statusLabels[item.status] }}
                </span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <span style="font-size:12.5px;color:var(--rdm-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  {{ item.productName }}
                </span>
                <span class="rdm-mono" style="font-size:11.5px;color:var(--rdm-muted);flex-shrink:0;">
                  {{ formatShortDate(item.updatedAt) }}
                </span>
              </div>
            </button>
          </div>
          <p v-else class="rdm-helper" style="font-size:12.5px;">{{ copy.historyEmpty }}</p>
        </section>
      </aside>

      <!-- ==================== RIGHT MAIN FOCUSED PANEL ==================== -->
      <section class="rdm-bento rdm-panel">
        <!-- Dynamic Operational Announcement (Hidden when disabled) -->
        <div
          v-if="publicConfig?.announcement?.enabled && publicConfig.announcement.text"
          class="rdm-callout"
          :class="publicConfig.announcement.level === 'warn' ? 'is-review' : 'is-succeeded'"
          style="margin-top:0;margin-bottom:20px;"
        >
          <span>{{ publicConfig.announcement.text }}</span>
        </div>

        <!-- ==================== TAB 1: REDEEM CARD ==================== -->
        <template v-if="activeTab === 'single'">
          <!-- Maintenance Banner (Disables new redemption, keeps Status Query usable) -->
          <div
            v-if="isMaintenanceMode"
            class="rdm-callout is-review"
            style="margin-top:0;margin-bottom:20px;"
          >
            <div>
              <div class="rdm-callout-title">{{ maintenanceTitle }}</div>
              <div>{{ publicConfig?.maintenance?.message || copy.maintenanceDefaultMsg }}</div>
            </div>
          </div>

          <!-- Step 1: Verify Card -->
          <form v-if="singleStep === 'verify'" @submit.prevent="handleVerify" style="display:flex;flex-direction:column;gap:16px;">
            <div class="rdm-panel-head" style="margin-bottom:6px;">
              <h1 class="rdm-title">{{ copy.tabSingle }}</h1>
              <p class="rdm-desc">{{ copy.cardInputHint }}</p>
            </div>

            <div class="rdm-field">
              <div class="rdm-input-row">
                <input
                  id="rdm-card-code"
                  v-model="cardCodeInput"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  class="rdm-input is-mono"
                  :placeholder="copy.cardInputPlaceholder"
                />
                <button
                  type="button"
                  class="rdm-btn rdm-btn-ghost"
                  @click="pasteCardCode('single')"
                >
                  <ClipboardPaste :size="16" aria-hidden="true" />
                  <span>{{ copy.pasteBtn }}</span>
                </button>
              </div>
            </div>

            <div v-if="verifyError" class="rdm-alert" :class="verifyError.tone">
              <AlertCircle :size="17" style="flex-shrink:0;margin-top:2px;" aria-hidden="true" />
              <div style="flex:1;min-width:0;">
                <div>{{ verifyError.message }}</div>
                <div v-if="verifyError.suggestQuery" style="margin-top:8px;">
                  <button
                    type="button"
                    class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                    @click="jumpToQueryWithCard"
                  >
                    {{ copy.goQueryBtn }}
                  </button>
                </div>
              </div>
            </div>

            <div class="rdm-actions-bar">
              <button
                type="submit"
                class="rdm-btn rdm-btn-volt"
                :disabled="verifying || isMaintenanceMode || !cardCodeInput.trim()"
              >
                <Loader2 v-if="verifying" :size="16" class="rdm-spin" aria-hidden="true" />
                <ShieldCheck v-else :size="16" aria-hidden="true" />
                <span>{{ verifying ? copy.verifyingBtn : copy.verifyBtn }}</span>
              </button>

              <div v-if="activeClient.isMock" class="rdm-mock-wrap">
                <button
                  type="button"
                  class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                  @click.stop="mockMenuOpen = !mockMenuOpen"
                >
                  <span>{{ copy.sandboxBadge }} ▾</span>
                </button>
                <div v-if="mockMenuOpen" class="rdm-mock-pop" @click.stop>
                  <button
                    v-for="preset in MOCK_TEST_CARDS"
                    :key="preset.code"
                    type="button"
                    class="rdm-mock-row"
                    @click="fillSampleCard(preset.code)"
                  >
                    <span>{{ preset.label }}</span>
                    <code class="rdm-mono" style="font-size:11.5px;color:var(--rdm-muted);">{{ preset.code.slice(-4) }}</code>
                  </button>
                </div>
              </div>
            </div>

            <div class="rdm-inline-notes">
              <div v-for="(notice, idx) in resolvedNotices" :key="idx">
                <b>{{ String(idx + 1).padStart(2, '0') }}</b>
                <span>{{ notice }}</span>
              </div>
            </div>
          </form>

          <!-- Step 2: Final Plan B Header (+ Plan A Green Duration Pill + Card Suffix) & Focused Session / Target Area -->
          <form v-else-if="singleStep === 'confirm' && verifiedData" @submit.prevent="handleSubmit" style="display:flex;flex-direction:column;gap:20px;">
            <div class="rdm-verified-head">
              <div class="rdm-verified-meta">
                <span class="rdm-badge is-succeeded">✓ {{ verifiedTagLabel }}</span>
                <span class="rdm-verified-name">{{ verifiedData.product.name }}</span>
                <span v-if="verifiedData.product.duration_label" class="rdm-badge is-succeeded">
                  {{ verifiedData.product.duration_label }}
                </span>
                <span class="rdm-card-suffix">{{ shortSuffix(verifiedData.card_mask) }}</span>
              </div>
              <button
                type="button"
                class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                @click="resetToVerify"
              >
                {{ copy.changeCardBtn }}
              </button>
            </div>

            <!-- Dynamic fields: supports Plan B session_json AND standard email/text/select -->
            <template v-for="field in verifiedData.form_fields" :key="field.key">
              <div v-if="field.type === 'session_json'" class="rdm-field" style="gap:12px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <label class="rdm-label" :for="`rdm-field-${field.key}`" style="font-size:16px;">
                    {{ field.label }}
                  </label>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <a
                      v-if="safeFetchUrl(field.fetch_url)"
                      class="rdm-btn rdm-btn-green-outline rdm-btn-sm"
                      :href="safeFetchUrl(field.fetch_url)"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{{ openSessionBtnLabel }} ↗</span>
                    </a>
                    <button
                      type="button"
                      class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                      @click="pasteSessionValue(field.key)"
                    >
                      <ClipboardPaste :size="14" aria-hidden="true" />
                      <span>{{ targetForm[field.key] ? repasteBtnLabel : copy.pasteBtn }}</span>
                    </button>
                    <button
                      v-if="activeClient.isMock"
                      type="button"
                      class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                      @click="fillDemoSession(field.key)"
                    >
                      {{ fillDemoSessionLabel }}
                    </button>
                    <button
                      v-if="targetForm[field.key]"
                      type="button"
                      class="rdm-btn rdm-btn-ghost rdm-btn-sm"
                      @click="onSessionInput(field.key, '')"
                    >
                      {{ clearBtnLabel }}
                    </button>
                  </div>
                </div>
                <textarea
                  :id="`rdm-field-${field.key}`"
                  :value="targetForm[field.key] || ''"
                  class="rdm-textarea"
                  :placeholder="field.placeholder || defaultSessionPlaceholder"
                  autocomplete="off"
                  spellcheck="false"
                  @input="onSessionInput(field.key, ($event.target as HTMLTextAreaElement).value)"
                />
                <p v-if="field.helper" class="rdm-helper">{{ field.helper }}</p>
                <p v-if="sessionPasteHint" class="rdm-helper">{{ sessionPasteHint }}</p>
                <div v-if="parsedSession && !parsedSession.ok" class="rdm-alert is-error">
                  <AlertCircle :size="16" style="flex-shrink:0;margin-top:2px;" aria-hidden="true" />
                  <span>{{ parsedSession.error }}</span>
                </div>
                <div v-else-if="parsedSession && parsedSession.ok && precheckState === 'checking'" class="rdm-precheck-card is-checking">
                  <div class="rdm-precheck-main">
                    <div class="rdm-precheck-account">
                      <span>{{ parsedTargetLabel }}：</span>
                      <strong class="rdm-mono">{{ parsedSession.email }}</strong>
                    </div>
                    <div class="rdm-precheck-tags">
                      <span class="rdm-badge is-neutral">
                        <Loader2 :size="13" class="rdm-spin" aria-hidden="true" />
                        <span>{{ precheckCheckingLabel }}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div v-else-if="parsedSession && parsedSession.ok && precheckResult && precheckResult.status === 'invalid'" class="rdm-alert is-error">
                  <AlertCircle :size="16" style="flex-shrink:0;margin-top:2px;" aria-hidden="true" />
                  <span>{{ precheckResult.reason || precheckInvalidFallback }}</span>
                </div>
                <div
                  v-else-if="parsedSession && parsedSession.ok && precheckResult"
                  class="rdm-precheck-card"
                  :class="`is-${precheckResult.status}`"
                >
                  <div class="rdm-precheck-main">
                    <div class="rdm-precheck-account">
                      <span>{{ parsedTargetLabel }}：</span>
                      <strong class="rdm-mono">{{ precheckResult.account_email || parsedSession.email }}</strong>
                    </div>
                    <div class="rdm-precheck-tags">
                      <template v-if="precheckResult.status === 'degraded'">
                        <span class="rdm-badge is-review">{{ precheckUnverifiedBadge }}</span>
                      </template>
                      <template v-else>
                        <span
                          class="rdm-badge"
                          :class="precheckResult.account_status === 'active' || !precheckResult.account_status ? 'is-succeeded' : 'is-failed'"
                        >
                          ● {{ precheckResult.account_status === 'active' || !precheckResult.account_status ? accountNormalLabel : accountAbnormalLabel }}
                        </span>
                        <span class="rdm-badge" :class="precheckPlanBadgeClass(precheckResult)">
                          {{ precheckPlanBadgeText(precheckResult) }}
                        </span>
                      </template>
                    </div>
                  </div>
                  <div v-if="precheckSubMessage(precheckResult)" class="rdm-precheck-sub">
                    <span>{{ precheckSubMessage(precheckResult) }}</span>
                  </div>
                </div>
                <div v-else-if="parsedSession && parsedSession.ok" class="rdm-parsed-bar">
                  <div>{{ parsedTargetLabel }}：<strong class="rdm-mono">{{ parsedSession.email }}</strong></div>
                  <span class="rdm-badge is-succeeded">{{ sessionValidLabel }}</span>
                </div>
              </div>

              <div v-else class="rdm-field">
                <label class="rdm-label" :for="`rdm-field-${field.key}`">
                  {{ field.label }}
                  <span v-if="field.required" style="color:var(--rdm-danger);">*</span>
                </label>
                <span v-if="field.type === 'select'" class="rdm-select-wrap">
                  <select
                    :id="`rdm-field-${field.key}`"
                    v-model="targetForm[field.key]"
                    class="rdm-select"
                    :required="field.required"
                  >
                    <option value="" disabled>{{ field.placeholder || '-' }}</option>
                    <option v-for="opt in field.options || []" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </option>
                  </select>
                  <ChevronDown :size="16" aria-hidden="true" />
                </span>
                <input
                  v-else
                  :id="`rdm-field-${field.key}`"
                  v-model="targetForm[field.key]"
                  :type="field.type === 'email' ? 'email' : 'text'"
                  class="rdm-input"
                  :required="field.required"
                  :placeholder="field.placeholder"
                  autocomplete="off"
                />
                <p v-if="field.helper" class="rdm-helper">{{ field.helper }}</p>
              </div>
            </template>

            <label v-if="showConfirmCheckbox" class="rdm-confirm-box">
              <input v-model="confirmChecked" type="checkbox" />
              <span v-if="hasSessionField && parsedSession?.ok">
                {{ confirmAccountPrefix }} <strong class="rdm-mono">{{ precheckResult?.account_email || parsedSession.email }}</strong>{{ degradedFreeConfirmActive ? confirmFreeAccountSuffix : ` ${confirmAccountSuffix}` }}
              </span>
              <span v-else-if="primaryTargetPreview">
                {{ confirmAccountPrefix }} <strong class="rdm-mono">{{ primaryTargetPreview }}</strong> {{ confirmAccountSuffix }}
              </span>
              <span v-else>{{ copy.confirmCheckboxPrefix }}</span>
            </label>

            <div v-if="submitError" class="rdm-alert is-error">
              <AlertCircle :size="16" style="flex-shrink:0;margin-top:2px;" aria-hidden="true" />
              <span>{{ submitError }}</span>
            </div>

            <div class="rdm-actions-bar" style="justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <template v-if="isStrictPrecheckBlocked">
                  <button
                    type="button"
                    class="rdm-btn rdm-btn-volt"
                    :disabled="precheckState === 'checking'"
                    @click="triggerManualPrecheck"
                  >
                    <RefreshCw :size="15" :class="{ 'rdm-spin': precheckState === 'checking' }" aria-hidden="true" />
                    <span>{{ recheckAccountBtnLabel }}</span>
                  </button>
                  <button type="submit" class="rdm-btn rdm-btn-ghost" disabled>
                    <CheckCircle2 :size="16" aria-hidden="true" />
                    <span>{{ copy.submitBtn }}</span>
                  </button>
                </template>
                <template v-else>
                  <button
                    type="submit"
                    class="rdm-btn rdm-btn-volt"
                    :disabled="!canSubmitRedeem"
                  >
                    <Loader2 v-if="submitting" :size="16" class="rdm-spin" aria-hidden="true" />
                    <CheckCircle2 v-else :size="16" aria-hidden="true" />
                    <span>{{ submitting ? copy.submittingBtn : copy.submitBtn }}</span>
                  </button>
                  <button
                    v-if="showManualRecheckBtn"
                    type="button"
                    class="rdm-btn rdm-btn-ghost"
                    :disabled="precheckState === 'checking'"
                    @click="triggerManualPrecheck"
                  >
                    <RefreshCw :size="15" :class="{ 'rdm-spin': precheckState === 'checking' }" aria-hidden="true" />
                    <span>{{ recheckAccountBtnLabel }}</span>
                  </button>
                </template>
              </div>
              <span class="rdm-helper">{{ hasSessionField ? sessionPrivacyHint : standardSubmitHint }}</span>
            </div>
          </form>

          <!-- Step 3: Plan A Minimal Dividers Progress & Result -->
          <div v-else-if="singleStep === 'result' && activeOrder">
            <div class="rdm-res-head">
              <div class="rdm-res-head-left">
                <div class="rdm-res-ico" :class="`is-${activeOrder.status}`">
                  <Check v-if="activeOrder.status === 'succeeded'" :size="21" aria-hidden="true" />
                  <X v-else-if="activeOrder.status === 'failed'" :size="21" aria-hidden="true" />
                  <AlertCircle v-else-if="activeOrder.status === 'review'" :size="21" aria-hidden="true" />
                  <Loader2 v-else :size="21" class="rdm-spin" aria-hidden="true" />
                </div>
                <div>
                  <h2 class="rdm-res-title">{{ orderResultTitle(activeOrder) }}</h2>
                  <div class="rdm-res-sub">
                    <strong>{{ activeOrder.product_name }}</strong>
                    <span v-if="activeOrder.duration_label" class="rdm-badge is-succeeded">{{ activeOrder.duration_label }}</span>
                    <span class="rdm-mono">{{ shortSuffix(activeOrder.card_mask) }}</span>
                  </div>
                </div>
              </div>
              <span class="rdm-badge" :class="`is-${activeOrder.status}`">
                {{ orderStatusBadge(activeOrder) }}
              </span>
            </div>

            <div class="rdm-meta-strip">
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.orderNoLabel }}</div>
                <div class="rdm-meta-v rdm-mono">
                  <span>{{ activeOrder.redeem_no }}</span>
                  <button type="button" class="rdm-copy-chip" @click="copyText(activeOrder.redeem_no, 'orderNo')">
                    {{ copiedKey === 'orderNo' ? copy.copiedText : copyBtnShortLabel }}
                  </button>
                </div>
              </div>
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.targetLabel }}</div>
                <div class="rdm-meta-v rdm-mono">{{ activeOrder.target_masked }}</div>
              </div>
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.updatedAtLabel }}</div>
                <div class="rdm-meta-v rdm-mono">{{ formatTime(activeOrder.updated_at) }}</div>
              </div>
            </div>

            <div class="rdm-callout" :class="`is-${activeOrder.status}`">
              <div style="flex:1;min-width:0;">
                <div class="rdm-callout-title">{{ orderCallout(activeOrder, pollTimedOut).title }}</div>
                <div>{{ orderCallout(activeOrder, pollTimedOut).body }}</div>
              </div>
              <button
                v-if="activeQueryToken && (activeOrder.status === 'queued' || activeOrder.status === 'processing' || activeOrder.status === 'review')"
                type="button"
                class="rdm-btn rdm-btn-outline rdm-btn-sm"
                @click="copyText(activeQueryToken, 'token')"
              >
                <Copy :size="13" aria-hidden="true" />
                <span>{{ copiedKey === 'token' ? copy.copiedText : copy.copyTokenBtn }}</span>
              </button>
            </div>

            <div class="rdm-h-stepper">
              <template v-for="(item, idx) in activeOrder.timeline" :key="item.key">
                <div class="rdm-h-step-item" :class="`is-${item.state}`">
                  <span class="rdm-h-node" :class="`is-${item.state}`">
                    {{ item.state === 'done' ? '✓' : item.state === 'error' ? '!' : item.state === 'review' ? '?' : idx + 1 }}
                  </span>
                  <span>{{ item.label }}</span>
                </div>
                <span
                  v-if="idx < activeOrder.timeline.length - 1"
                  class="rdm-h-line"
                  :class="item.state === 'done' ? 'is-done' : item.state === 'error' ? 'is-error' : item.state === 'review' ? 'is-review' : ''"
                />
              </template>
            </div>

            <div class="rdm-actions-bar" style="margin-top:24px;">
              <button
                v-if="activeOrder.status === 'queued' || activeOrder.status === 'processing' || activeOrder.status === 'review'"
                type="button"
                class="rdm-btn rdm-btn-solid"
                :disabled="refreshingOrder"
                @click="refreshActiveOrder"
              >
                <RefreshCw :size="15" :class="{ 'rdm-spin': refreshingOrder }" aria-hidden="true" />
                <span>{{ activeOrder.status === 'review' ? recheckBtnLabel : copy.manualRefreshBtn }}</span>
              </button>
              <button
                v-else-if="activeOrder.status === 'failed' && activeOrder.card_released && activeOrder.can_retry"
                type="button"
                class="rdm-btn rdm-btn-solid"
                @click="resetToVerify"
              >
                {{ copy.retryWithCardBtn }}
              </button>
              <button
                v-else-if="activeOrder.status === 'succeeded'"
                type="button"
                class="rdm-btn rdm-btn-solid"
                @click="startFreshRedeem"
              >
                {{ copy.newRedeemBtn }}
              </button>
              <button
                v-else
                type="button"
                class="rdm-btn rdm-btn-solid"
                @click="handleContactSupport"
              >
                {{ contactSupportLabel }}
              </button>

              <button
                v-if="activeOrder.status === 'succeeded'"
                type="button"
                class="rdm-btn rdm-btn-outline"
                @click="pickHistoryItem(activeOrder.redeem_no)"
              >
                {{ viewRecordBtnLabel }}
              </button>
              <button
                v-else-if="activeOrder.status === 'failed' && !activeOrder.card_released"
                type="button"
                class="rdm-btn rdm-btn-outline"
                @click="startFreshRedeem"
              >
                {{ copy.changeCardBtn }}
              </button>
              <button
                v-else
                type="button"
                class="rdm-btn rdm-btn-outline"
                @click="handleContactSupport"
              >
                {{ contactSupportLabel }}
              </button>
            </div>
            <p v-if="supportHintVisible" class="rdm-helper" style="margin-top:10px;">
              {{ defaultSupportHint }}
            </p>
          </div>
        </template>

        <!-- ==================== TAB 2: STATUS QUERY ==================== -->
        <template v-else-if="activeTab === 'query'">
          <div class="rdm-panel-head">
            <h1 class="rdm-title">{{ copy.tabQuery }}</h1>
            <p class="rdm-desc">{{ copy.queryTokenNote }}</p>
          </div>

          <form @submit.prevent="handleQuery" style="display:flex;flex-direction:column;gap:16px;">
            <div>
              <div class="rdm-seg">
                <button
                  type="button"
                  :class="{ 'is-on': queryMode === 'card_code' }"
                  @click="queryMode = 'card_code'; queryError = ''"
                >
                  {{ copy.queryModeCard }}
                </button>
                <button
                  type="button"
                  :class="{ 'is-on': queryMode === 'redeem_no' }"
                  @click="queryMode = 'redeem_no'; queryError = ''"
                >
                  {{ copy.queryModeOrder }}
                </button>
              </div>
            </div>

            <div v-if="queryMode === 'card_code'" class="rdm-field">
              <div class="rdm-input-row">
                <input
                  id="rdm-query-card"
                  v-model="queryCardInput"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  class="rdm-input is-mono"
                  :placeholder="copy.queryCardPlaceholder"
                />
                <button type="button" class="rdm-btn rdm-btn-ghost" @click="pasteCardCode('query')">
                  <ClipboardPaste :size="16" aria-hidden="true" />
                  <span>{{ copy.pasteBtn }}</span>
                </button>
              </div>
            </div>

            <template v-else>
              <div class="rdm-field">
                <label class="rdm-label" for="rdm-query-no">{{ copy.queryOrderNoLabel }}</label>
                <input
                  id="rdm-query-no"
                  v-model="queryOrderNoInput"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  class="rdm-input is-mono"
                  :placeholder="copy.queryOrderNoPlaceholder"
                />
              </div>
              <div class="rdm-field">
                <label class="rdm-label" for="rdm-query-token">{{ copy.queryTokenLabel }}</label>
                <input
                  id="rdm-query-token"
                  v-model="queryTokenInput"
                  type="password"
                  autocomplete="off"
                  class="rdm-input is-mono"
                  :placeholder="copy.queryTokenPlaceholder"
                />
              </div>
            </template>

            <div v-if="queryError" class="rdm-alert is-error">
              <AlertCircle :size="16" style="flex-shrink:0;margin-top:2px;" aria-hidden="true" />
              <span>{{ queryError }}</span>
            </div>

            <div class="rdm-actions-bar">
              <button type="submit" class="rdm-btn rdm-btn-volt" :disabled="querying">
                <Loader2 v-if="querying" :size="16" class="rdm-spin" aria-hidden="true" />
                <Search v-else :size="16" aria-hidden="true" />
                <span>{{ querying ? copy.queryingBtn : copy.queryBtn }}</span>
              </button>
            </div>
          </form>

          <div v-if="queriedOrder" style="margin-top:24px;border-top:1px solid var(--rdm-line);padding-top:24px;">
            <div class="rdm-res-head">
              <div class="rdm-res-head-left">
                <div class="rdm-res-ico" :class="`is-${queriedOrder.status}`">
                  <Check v-if="queriedOrder.status === 'succeeded'" :size="21" aria-hidden="true" />
                  <X v-else-if="queriedOrder.status === 'failed'" :size="21" aria-hidden="true" />
                  <AlertCircle v-else-if="queriedOrder.status === 'review'" :size="21" aria-hidden="true" />
                  <Loader2 v-else :size="21" class="rdm-spin" aria-hidden="true" />
                </div>
                <div>
                  <h2 class="rdm-res-title">{{ orderResultTitle(queriedOrder) }}</h2>
                  <div class="rdm-res-sub">
                    <strong>{{ queriedOrder.product_name }}</strong>
                    <span v-if="queriedOrder.duration_label" class="rdm-badge is-succeeded">{{ queriedOrder.duration_label }}</span>
                    <span class="rdm-mono">{{ shortSuffix(queriedOrder.card_mask) }}</span>
                  </div>
                </div>
              </div>
              <span class="rdm-badge" :class="`is-${queriedOrder.status}`">
                {{ orderStatusBadge(queriedOrder) }}
              </span>
            </div>

            <div class="rdm-meta-strip">
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.orderNoLabel }}</div>
                <div class="rdm-meta-v rdm-mono">
                  <span>{{ queriedOrder.redeem_no }}</span>
                  <button type="button" class="rdm-copy-chip" @click="copyText(queriedOrder.redeem_no, 'qOrderNo')">
                    {{ copiedKey === 'qOrderNo' ? copy.copiedText : copyBtnShortLabel }}
                  </button>
                </div>
              </div>
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.targetLabel }}</div>
                <div class="rdm-meta-v rdm-mono">{{ queriedOrder.target_masked }}</div>
              </div>
              <div class="rdm-meta-cell">
                <div class="rdm-meta-k">{{ copy.updatedAtLabel }}</div>
                <div class="rdm-meta-v rdm-mono">{{ formatTime(queriedOrder.updated_at) }}</div>
              </div>
            </div>

            <div class="rdm-callout" :class="`is-${queriedOrder.status}`">
              <div style="flex:1;min-width:0;">
                <div class="rdm-callout-title">{{ orderCallout(queriedOrder, false).title }}</div>
                <div>{{ orderCallout(queriedOrder, false).body }}</div>
              </div>
            </div>

            <div v-if="queriedOrder.timeline?.length" class="rdm-h-stepper">
              <template v-for="(item, idx) in queriedOrder.timeline" :key="item.key">
                <div class="rdm-h-step-item" :class="`is-${item.state}`">
                  <span class="rdm-h-node" :class="`is-${item.state}`">
                    {{ item.state === 'done' ? '✓' : item.state === 'error' ? '!' : item.state === 'review' ? '?' : idx + 1 }}
                  </span>
                  <span>{{ item.label }}</span>
                </div>
                <span
                  v-if="idx < queriedOrder.timeline.length - 1"
                  class="rdm-h-line"
                  :class="item.state === 'done' ? 'is-done' : item.state === 'error' ? 'is-error' : item.state === 'review' ? 'is-review' : ''"
                />
              </template>
            </div>
          </div>
        </template>

        <!-- ==================== TAB 3: HELP & FAQ ==================== -->
        <template v-else>
          <div class="rdm-panel-head">
            <h1 class="rdm-title">{{ helpTabLabel }}</h1>
            <p class="rdm-desc">{{ helpSubtitle }}</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:22px;">
            <div class="rdm-help-steps">
              <div v-for="(s, idx) in helpSteps" :key="idx" class="rdm-help-step">
                <span class="rdm-badge is-succeeded">0{{ idx + 1 }}</span>
                <strong style="display:block;margin-top:7px;font-size:14px;">{{ s.title }}</strong>
                <p class="rdm-helper" style="margin-top:4px;">{{ s.desc }}</p>
              </div>
            </div>

            <div class="rdm-vault" style="padding:16px 18px;">
              <strong style="display:block;font-size:14.5px;margin-bottom:8px;">{{ billingGuideTitle }}</strong>
              <ol style="margin:0;padding-left:20px;font-size:13.5px;color:var(--rdm-ink-2);display:flex;flex-direction:column;gap:5px;">
                <li v-for="(line, i) in billingGuideLines" :key="i">{{ line }}</li>
              </ol>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <div v-for="(faq, idx) in faqItems" :key="idx" class="rdm-faq-item">
                <button
                  type="button"
                  class="rdm-faq-q"
                  @click="openFaqIdx = openFaqIdx === idx ? -1 : idx"
                >
                  <span>{{ faq.q }}</span>
                  <span style="color:var(--rdm-muted);">{{ openFaqIdx === idx ? '−' : '+' }}</span>
                </button>
                <div v-if="openFaqIdx === idx" class="rdm-faq-a">{{ faq.a }}</div>
              </div>
            </div>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  Copy,
  CreditCard,
  HelpCircle,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-vue-next'
import {
  RedeemApiError,
  type PrecheckAccountResponse,
  type PublicConfigResponse,
  type RecentHistoryRecord,
  type RedeemApiClient,
  type RedeemHostMode,
  type RedeemLocale,
  type RedeemOrderView,
  type VerifyCardResponse,
} from '../types.ts'
import { createHttpRedeemClient } from '../api/client.ts'
import { createMockRedeemClient, MOCK_TEST_CARDS } from '../api/mock.ts'
import { getRedeemCopy } from '../i18n/messages.ts'
import {
  clearActiveSession,
  clearRecentHistory,
  createIdempotencyKey,
  isTerminalStatus,
  loadActiveSession,
  loadRecentHistory,
  parseSessionInput,
  SANDBOX_DEMO_SESSION_JSON,
  saveActiveSession,
  upsertRecentHistory,
} from '../utils/session.ts'
import '../styles/redeem-core.css'

const MAX_POLL_ATTEMPTS = 20

const props = withDefaults(
  defineProps<{
    mode?: RedeemHostMode
    locale?: RedeemLocale | string
    apiBase?: string
    useMock?: boolean
    client?: RedeemApiClient
  }>(),
  {
    mode: 'standalone',
    locale: 'zh-CN',
    apiBase: '/redeem-api/v1',
    useMock: true,
    client: undefined,
  },
)

const emit = defineEmits<{
  (e: 'contact-support', redeemNo?: string): void
}>()

const activeClient = computed<RedeemApiClient>(() => {
  if (props.client) return props.client
  return props.useMock
    ? createMockRedeemClient()
    : createHttpRedeemClient({ apiBase: props.apiBase })
})

const copy = computed(() => getRedeemCopy(props.locale))
const isEn = computed(() => String(props.locale || '').startsWith('en'))

const helpTabLabel = computed(() => (isEn.value ? 'Help' : props.locale === 'zh-TW' ? '使用幫助' : '使用帮助'))
const helpSubtitle = computed(() =>
  isEn.value ? 'How to redeem, check your subscription, and resolve issues.' : '兑换步骤、获取 Session 方法与常见问题。',
)
const verifiedTagLabel = computed(() => (isEn.value ? 'Verified' : props.locale === 'zh-TW' ? '已驗證' : '已验证'))
const openSessionBtnLabel = computed(() => (isEn.value ? 'Open Session Page' : '打开获取 Session'))
const defaultSessionPlaceholder = computed(() =>
  isEn.value
    ? 'Steps to copy your Session:\n1. Sign in to your ChatGPT account in this browser, then click "Open Session Page" above\n2. Press Ctrl+A and Ctrl+C to copy the entire response\n3. Return here and click "Paste" or press Ctrl+V (full JSON starting with { and ending with })'
    : '获取与粘贴步骤：\n1. 请先在当前浏览器中登录您的 ChatGPT 账号，然后点击右上角「打开获取 Session」\n2. 在新打开的页面中按 Ctrl+A 全选，再按 Ctrl+C 复制全部内容\n3. 回到本页点击「粘贴」或按 Ctrl+V 粘贴到此处（以 { 开头、} 结尾的完整内容）',
)
const repasteBtnLabel = computed(() => (isEn.value ? 'Repaste' : '重新粘贴'))
function safeFetchUrl(url?: string): string {
  const clean = (url || '').trim()
  if (!clean) return ''
  return clean.startsWith('https://') || (clean.startsWith('/') && !clean.startsWith('//')) ? clean : ''
}
const fillDemoSessionLabel = computed(() => (isEn.value ? 'Fill Test Session' : '填入测试 Session'))
const clearBtnLabel = computed(() => (isEn.value ? 'Clear' : '清空'))
const parsedTargetLabel = computed(() => (isEn.value ? 'Target Account' : '充值目标账号'))
const sessionValidLabel = computed(() => (isEn.value ? 'Valid JSON' : '格式有效'))
const confirmAccountPrefix = computed(() => (isEn.value ? 'Confirm recharging' : '确认充入'))
const confirmAccountSuffix = computed(() => (isEn.value ? '(verified correct account)' : '（已核对未登错号）'))
const confirmFreeAccountSuffix = computed(() =>
  isEn.value
    ? ', and I confirm this account is currently on the Free plan with no active subscription'
    : '，且我已确认该账号为免费版、无有效会员订阅',
)
const precheckCheckingLabel = computed(() => (isEn.value ? 'Checking account status…' : '正在核验账号状态…'))
const precheckUnverifiedBadge = computed(() => (isEn.value ? 'Not Auto-Checked' : '未自动检测'))
const accountNormalLabel = computed(() => (isEn.value ? 'Account Active' : '账号正常'))
const accountAbnormalLabel = computed(() => (isEn.value ? 'Account Abnormal' : '账号异常'))
const recheckAccountBtnLabel = computed(() => (isEn.value ? 'Recheck Account' : '重新检测'))
const precheckInvalidFallback = computed(() =>
  isEn.value
    ? 'Session may be expired or invalid. Sign in to ChatGPT again, click "Open Session Page", and paste the refreshed JSON.'
    : 'Session 可能已过期或无效，请在浏览器重新登录 ChatGPT 后，点击右上角「打开获取 Session」重新复制粘贴。',
)
const sessionPrivacyHint = computed(() =>
  isEn.value ? 'Used once in memory and discarded immediately after completion.' : '凭据仅用于本次充值，完成后自动销毁',
)
const standardSubmitHint = computed(() =>
  isEn.value ? 'Please double-check your account before submitting.' : '确认账号无误后提交，处理期间请勿重复点击',
)
const copyBtnShortLabel = computed(() => (isEn.value ? 'Copy' : '复制'))
const recheckBtnLabel = computed(() => (isEn.value ? 'Recheck Status' : '复查进度'))
const contactSupportLabel = computed(() =>
  isEn.value
    ? props.mode === 'standalone'
      ? 'Contact Seller'
      : 'Contact Support'
    : props.mode === 'standalone'
      ? '联系购卡商家'
      : '联系客服',
)
const viewRecordBtnLabel = computed(() => (isEn.value ? 'View Record' : '查看兑换记录'))
const defaultSupportHint = computed(() => {
  if (isEn.value) {
    return props.mode === 'standalone'
      ? 'Redeem No copied — please send it to your card seller for assistance (never share full card code).'
      : 'Redeem No copied — please reach out via the support button in the top bar (never share full card code).'
  }
  return props.mode === 'standalone'
    ? '已复制兑换单号，请发给您的购卡商家核对处理，无需发送完整卡密。'
    : '已复制兑换单号，请点击页面顶部「联系客服」核对处理，无需发送完整卡密。'
})
const supportHintVisible = ref(false)

function orderStatusBadge(order: RedeemOrderView): string {
  if (order.status === 'failed') {
    if (isEn.value) return order.card_released ? 'Released' : 'Failed'
    return order.card_released ? '已退卡' : '兑换失败'
  }
  return copy.value.statusLabels[order.status]
}

function orderResultTitle(order: RedeemOrderView): string {
  if (isEn.value) {
    if (order.status === 'succeeded') return 'Recharge Succeeded'
    if (order.status === 'failed') return order.card_released ? 'Redeem Failed · Card Released' : 'Redeem Failed'
    if (order.status === 'review') return 'Result Pending Confirmation'
    return 'Processing Recharge…'
  }
  if (order.status === 'succeeded') return '充值成功'
  if (order.status === 'failed') return order.card_released ? '兑换失败 · 卡密已退回' : '兑换失败'
  if (order.status === 'review') return '充值结果待确认'
  return '正在为您充值…'
}

function orderCallout(order: RedeemOrderView, timedOut: boolean): { title: string; body: string } {
  if (order.status === 'succeeded') {
    const guide = order.result?.guide_steps?.[0] || order.result?.summary
    return {
      title: isEn.value ? `Activated for ${order.target_masked}` : `会员已发放至 ${order.target_masked}`,
      body:
        guide ||
        (isEn.value
          ? 'Sign out and sign back in to refresh your subscription status under Settings → Account.'
          : '请退出登录并重新登录刷新本地缓存，即可在 Settings → Account 查看最新有效期。'),
    }
  }
  if (order.status === 'failed') {
    if (order.card_released) {
      return {
        title: order.error_message || (isEn.value ? 'Recharge could not be completed' : '本次未能完成充值'),
        body:
          order.next_step ||
          (isEn.value
            ? 'Your card has been released and can be used again. Verify your account and retry.'
            : '本次未扣减卡密权益，该卡密可重新使用，核对账号后可直接重新兑换。'),
      }
    }
    return {
      title: order.error_message || (isEn.value ? 'Recharge failed — support required' : '充值未成功，暂需核对'),
      body:
        order.next_step ||
        (isEn.value
          ? 'Card release is not yet confirmed. Please contact support with your Redeem No.'
          : '卡密暂未确认退回，请复制兑换单号联系客服核实处理。'),
    }
  }
  if (order.status === 'review') {
    return {
      title: order.error_message || (isEn.value ? 'Do not resubmit — syncing result' : '请勿重复兑换，系统正在继续同步结果'),
      body:
        order.next_step ||
        (isEn.value
          ? 'Result is temporarily delayed. Please recheck in a few minutes or contact support with your Redeem No.'
          : '充值结果暂未返回，系统已为您暂存本次记录；请 2～5 分钟后点「复查进度」或凭兑换单号联系客服。'),
    }
  }
  if (timedOut) {
    return { title: copy.value.pollTimeoutTitle, body: copy.value.pollTimeoutDesc }
  }
  return {
    title: isEn.value ? 'Submitted for recharge (typically 15–60s)' : '已提交充值处理，通常 15～60 秒完成',
    body: isEn.value
      ? 'Refreshing this tab restores progress automatically. Status syncs automatically every 3 seconds.'
      : '期间刷新本页会自动恢复进度，请勿重复兑换；系统会每 3 秒自动同步最新状态。',
  }
}

function handleContactSupport() {
  const redeemNo = activeOrder.value?.redeem_no
  if (redeemNo) {
    void copyText(redeemNo, 'orderNo')
  }
  emit('contact-support', redeemNo)
  supportHintVisible.value = true
}

const helpSteps = computed(() =>
  isEn.value
    ? [
        { title: 'Verify Card', desc: 'Check plan and availability without consuming your card.' },
        { title: 'Paste Session', desc: 'Open the session page after signing in, copy full JSON and confirm your email.' },
        { title: 'Relogin to Refresh', desc: 'Log out and back in to refresh your subscription badge.' },
      ]
    : [
        { title: '验证卡密', desc: '核对套餐与状态，校验阶段不消耗卡密。' },
        { title: '粘贴 Session', desc: '登录后打开 Session 页面全选复制粘贴，核对邮箱无误后提交。' },
        { title: '退出重登查看到账', desc: '成功后退出重新登录，即可在官方账户页核对有效期。' },
      ],
)

const billingGuideTitle = computed(() =>
  isEn.value ? 'How to verify activation & official billing' : '如何核对到账与官方订阅账单',
)
const billingGuideLines = computed(() =>
  isEn.value
    ? [
        'After redemption succeeds, log out and log back into your target account to refresh cached state.',
        'Open Settings → Account / Billing on the official site to verify your plan, expiry date, and auto-renewal status.',
        'If an order enters pending confirmation or fails, copy the Redeem No and contact your card seller — never share your full card code publicly.',
      ]
    : [
        '充值成功后，先点击目标平台头像退出登录并重新登录，以刷新本地状态缓存。',
        '进入官方 Settings → Account / Billing 即可查看当前套餐、到期日及自动续费状态。',
        '如遇异常或结果待确认，请复制「兑换单号」联系您的购卡商家核对，切勿公开发送完整卡密。',
      ],
)

const faqItems = computed(() =>
  isEn.value
    ? [
        { q: 'Why does my card say inactive?', a: 'Cards activate automatically after purchase fulfillment. Wait 10–30 seconds and verify again; if still inactive after 3 minutes, contact your seller.' },
        { q: 'Will a failed redemption consume my card?', a: 'No. Confirmed non-delivery automatically releases your card so you can retry.' },
        { q: 'What does Result Pending Confirmation mean?', a: 'When the recharge result is delayed, your card stays reserved to prevent duplicate charges—do not resubmit; check status later or contact your seller with your Redeem No.' },
      ]
    : [
        { q: '卡密提示「未激活」怎么办？', a: '购卡发货后会自动激活，刚下单请等待 10～30 秒重试；超过 3 分钟仍未激活请保留订单号联系您的购卡商家核对。' },
        { q: '充值失败会吞卡吗？', a: '不会。确认充值未成功时系统会自动退回卡密，核对账号后可直接重新兑换。' },
        { q: '显示「结果待确认 / 待核实」是什么意思？', a: '充值结果暂未返回时，系统会先为您暂存本次记录并生成兑换单号。请勿重复兑换，稍后在「状态查询」复查或凭单号联系您的购卡商家。' },
        { q: '刷新或关闭页面后怎么找回进度？', a: '同页刷新会自动恢复；换设备或关闭后可在「状态查询」输入完整卡密或「单号 + 凭证」查看。' },
      ],
)

const activeTab = ref<'single' | 'query' | 'help'>('single')
const singleStep = ref<'verify' | 'confirm' | 'result'>('verify')
const publicConfig = ref<PublicConfigResponse | null>(null)
const mockMenuOpen = ref(false)
const openFaqIdx = ref(0)

// Step 1
const cardCodeInput = ref('')
const verifying = ref(false)
const verifyError = ref<{ message: string; tone: 'is-error' | 'is-warn'; suggestQuery: boolean } | null>(null)
const verifiedData = ref<VerifyCardResponse | null>(null)

// Step 2
const targetForm = reactive<Record<string, string>>({})
const parsedSession = ref<{ ok: true; email: string } | { ok: false; error: string } | null>(null)
const precheckState = ref<'idle' | 'checking' | 'done'>('idle')
const precheckResult = ref<PrecheckAccountResponse | null>(null)
const sessionPasteHint = ref('')
let sessionPasteHintTimer: ReturnType<typeof setTimeout> | null = null
let lastPrecheckedRaw = ''
let precheckSeq = 0
const confirmChecked = ref(false)
const submitting = ref(false)
const submitError = ref('')
let currentIdempotencyKey = ''

// Step 3
const activeOrder = ref<RedeemOrderView | null>(null)
const activeQueryToken = ref('')
const refreshingOrder = ref(false)
const pollTimedOut = ref(false)
let pollTimer: ReturnType<typeof setTimeout> | null = null
let pollAttempts = 0

// Tab 2: Query
const queryMode = ref<'card_code' | 'redeem_no'>('card_code')
const queryCardInput = ref('')
const queryOrderNoInput = ref('')
const queryTokenInput = ref('')
const querying = ref(false)
const queryError = ref('')
const queriedOrder = ref<RedeemOrderView | null>(null)

const recentHistory = ref<RecentHistoryRecord[]>([])
const copiedKey = ref('')

const hasSessionField = computed(() =>
  Boolean(verifiedData.value?.form_fields.some((f) => f.type === 'session_json')),
)

const primaryTargetPreview = computed(() => {
  if (!verifiedData.value) return ''
  for (const f of verifiedData.value.form_fields) {
    if (f.type !== 'session_json') {
      const val = String(targetForm[f.key] || '').trim()
      if (val) return val
    }
  }
  return ''
})

const isMaintenanceMode = computed(() =>
  Boolean(
    publicConfig.value?.maintenance?.enabled ||
      (publicConfig.value?.features && publicConfig.value.features.single_redeem === false),
  ),
)
const maintenanceTitle = computed(() => (isEn.value ? 'Service Under Maintenance' : '系统维护中'))

const showConfirmCheckbox = computed(() => {
  if (!hasSessionField.value) return true
  if (!parsedSession.value || !parsedSession.value.ok) return false
  if (precheckState.value === 'checking') return false
  if (precheckResult.value && !precheckResult.value.can_submit) return false
  return true
})

const degradedFreeConfirmActive = computed(() =>
  Boolean(precheckResult.value?.status === 'degraded' && precheckResult.value.require_free_confirm),
)

const isStrictPrecheckBlocked = computed(() =>
  Boolean(
    hasSessionField.value &&
      parsedSession.value?.ok &&
      precheckResult.value?.status === 'degraded' &&
      !precheckResult.value.can_submit,
  ),
)

const showManualRecheckBtn = computed(() =>
  Boolean(
    hasSessionField.value &&
      parsedSession.value?.ok &&
      precheckResult.value &&
      (precheckResult.value.status === 'degraded' || precheckResult.value.status === 'invalid'),
  ),
)

const canSubmitRedeem = computed(() => {
  if (submitting.value || isMaintenanceMode.value || !confirmChecked.value) return false
  if (hasSessionField.value) {
    if (!parsedSession.value || !parsedSession.value.ok) return false
    if (precheckState.value === 'checking') return false
    if (precheckResult.value && !precheckResult.value.can_submit) return false
    return true
  }
  if (verifiedData.value) {
    for (const f of verifiedData.value.form_fields) {
      if (f.required && !String(targetForm[f.key] || '').trim()) return false
    }
  }
  return true
})

function formatPlanName(plan?: string | null): string {
  const clean = (plan || '').trim().toLowerCase()
  if (!clean) return isEn.value ? 'Unknown' : '未知'
  if (clean === 'free') return 'Free'
  if (clean === 'plus') return 'Plus'
  if (clean === 'pro') return 'Pro'
  if (clean === 'go') return 'Go'
  if (clean === 'team') return 'Team'
  return clean.toUpperCase()
}

function precheckPlanBadgeClass(res: PrecheckAccountResponse): string {
  if (res.status === 'blocked') return 'is-failed'
  if (res.status === 'passed' && res.subscription_active && res.stackable) return 'is-info'
  return 'is-succeeded'
}

function precheckPlanBadgeText(res: PrecheckAccountResponse): string {
  const plan = formatPlanName(res.current_plan)
  if (res.account_status && res.account_status !== 'active') {
    return isEn.value ? `Plan: ${plan}` : `当前套餐：${plan}`
  }
  if (res.status === 'passed') {
    if (res.subscription_active && res.stackable) {
      return isEn.value ? `Plan: ${plan} · Overwrite OK` : `当前套餐：${plan} · 可覆盖`
    }
    return isEn.value ? `Plan: ${plan} (No Subscription)` : `当前套餐：${plan}（未订阅）`
  }
  if (res.status === 'blocked') {
    return isEn.value ? `Plan: ${plan} (Active)` : `当前套餐：${plan}（生效中）`
  }
  return isEn.value ? `Plan: ${plan}` : `当前套餐：${plan}`
}

function precheckSubMessage(res: PrecheckAccountResponse): string {
  if (res.reason) return res.reason
  if (res.warnings && res.warnings.length > 0) return res.warnings.join('；')
  return ''
}

const resolvedNotices = computed(() => copy.value.staticNotices)

function shortSuffix(mask: string): string {
  const s = (mask || '').trim()
  if (s.length <= 9) return s
  return `****-${s.slice(-4)}`
}

function formatTime(iso: string): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${mm}-${dd} ${hh}:${mi}:${ss}`
}

function formatShortDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${m}-${day}`
}

function parseSessionLocally(raw: string): { ok: true; email: string } | { ok: false; error: string } | null {
  const isSandbox = Boolean(activeClient.value.isMock || verifiedData.value?.product.delivery_type === 'sandbox')
  return parseSessionInput(raw, {
    sandboxOnly: isSandbox,
    isEn: isEn.value,
  })
}

function resetPrecheckState() {
  precheckSeq += 1
  precheckState.value = 'idle'
  precheckResult.value = null
  lastPrecheckedRaw = ''
}

function shouldRunRemotePrecheck(): boolean {
  if (!activeClient.value.precheckAccount || !verifiedData.value) return false
  if (verifiedData.value.product.precheck_mode === 'off') return false
  if (
    !activeClient.value.isMock &&
    verifiedData.value.product.delivery_type === 'sandbox' &&
    !verifiedData.value.product.precheck_mode
  ) {
    return false
  }
  return true
}

async function runAccountPrecheck(fieldKey: string, rawTrimmed: string) {
  if (!activeClient.value.precheckAccount || !verifiedData.value) return
  const seq = ++precheckSeq
  const fallbackEmail = parsedSession.value && parsedSession.value.ok ? parsedSession.value.email : ''
  const stackable = Boolean(verifiedData.value.product.stackable)
  const mode = verifiedData.value.product.precheck_mode || 'degrade'

  precheckState.value = 'checking'
  precheckResult.value = null
  confirmChecked.value = false
  submitError.value = ''

  try {
    const res = await activeClient.value.precheckAccount({
      verify_token: verifiedData.value.verify_token,
      target_data: { [fieldKey]: rawTrimmed },
    })
    if (seq !== precheckSeq) return
    precheckResult.value = res
    precheckState.value = 'done'
    if (!res.can_submit) {
      confirmChecked.value = false
    }
  } catch (err) {
    if (seq !== precheckSeq) return
    // If backend has not enabled /redeem/precheck yet (404/405), fall back silently to local format check
    if (err instanceof RedeemApiError && (err.httpStatus === 404 || err.httpStatus === 405)) {
      precheckState.value = 'idle'
      precheckResult.value = null
      return
    }
    if (err instanceof RedeemApiError && (err.code === 'VERIFY_TOKEN_INVALID' || err.code === 'VERIFY_TOKEN_EXPIRED')) {
      precheckResult.value = {
        status: 'invalid',
        account_email: fallbackEmail,
        can_submit: false,
        reason: resolveApiErrorMessage(err),
      }
      precheckState.value = 'done'
      return
    }
    if (err instanceof RedeemApiError && err.httpStatus === 502) {
      precheckResult.value = {
        status: 'invalid',
        account_email: fallbackEmail,
        can_submit: false,
        reason: precheckInvalidFallback.value,
      }
      precheckState.value = 'done'
      return
    }
    const isStrict = mode === 'strict'
    precheckResult.value = {
      status: 'degraded',
      precheck_mode: mode,
      account_email: fallbackEmail,
      stackable,
      can_submit: !isStrict,
      require_free_confirm: !isStrict && !stackable,
      reason: isStrict
        ? isEn.value
          ? 'Account status was not auto-checked. This product requires verification before submitting — please click Recheck Account.'
          : '账号状态暂未自动核验，当前商品需核验通过后方可提交，请稍后点击下方「重新检测」。'
        : stackable
          ? isEn.value
            ? 'Account status was not auto-checked. Please confirm the email before submitting, or click Recheck Account later.'
            : '账号状态暂未自动核验，请确认目标邮箱无误后提交，或稍后点击重新检测。'
          : isEn.value
            ? 'Account status was not auto-checked. Please confirm this account has no active membership before submitting, or click Recheck Account later.'
            : '账号状态暂未自动核验，请确认该账号当前无有效会员后提交，或稍后点击重新检测。',
    }
    precheckState.value = 'done'
  }
}

function triggerManualPrecheck() {
  if (!verifiedData.value || precheckState.value === 'checking') return
  const sessionField = verifiedData.value.form_fields.find((f) => f.type === 'session_json')
  if (!sessionField) return
  const trimmed = String(targetForm[sessionField.key] || '').trim()
  if (!trimmed || !parsedSession.value?.ok) return
  lastPrecheckedRaw = trimmed
  void runAccountPrecheck(sessionField.key, trimmed)
}

function onSessionInput(key: string, val: string) {
  sessionPasteHint.value = ''
  targetForm[key] = val
  parsedSession.value = parseSessionLocally(val)
  if (!parsedSession.value || !parsedSession.value.ok) {
    confirmChecked.value = false
    resetPrecheckState()
    return
  }
  const trimmed = val.trim()
  if (!shouldRunRemotePrecheck()) {
    precheckState.value = 'idle'
    precheckResult.value = null
    return
  }
  // Once all 4 local checks pass, automatically fire at most ONE precheck request per distinct Session text
  if (trimmed === lastPrecheckedRaw) return
  lastPrecheckedRaw = trimmed
  void runAccountPrecheck(key, trimmed)
}

function fillDemoSession(key: string) {
  onSessionInput(key, SANDBOX_DEMO_SESSION_JSON)
}

function resolveApiErrorMessage(err: unknown): string {
  if (err instanceof RedeemApiError) {
    return err.message || copy.value.errorMessages[err.code] || copy.value.errorMessages.INTERNAL_ERROR
  }
  return copy.value.errorMessages.INTERNAL_ERROR
}

function stopPolling() {
  if (pollTimer !== null) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
}

function syncHistory(order: RedeemOrderView) {
  recentHistory.value = upsertRecentHistory({
    redeemNo: order.redeem_no,
    cardMask: order.card_mask,
    productName: order.product_name,
    status: order.status,
    updatedAt: order.updated_at,
  })
}

function scheduleNextPoll(delayMs: number) {
  stopPolling()
  if (!activeOrder.value || !activeQueryToken.value) return
  if (activeOrder.value.status !== 'queued' && activeOrder.value.status !== 'processing') return
  if (pollAttempts >= MAX_POLL_ATTEMPTS) {
    pollTimedOut.value = true
    return
  }
  pollTimer = setTimeout(() => {
    void pollOrderOnce()
  }, Math.max(800, delayMs || 1800))
}

async function pollOrderOnce() {
  if (!activeOrder.value || !activeQueryToken.value) return
  pollAttempts += 1
  try {
    const res = await activeClient.value.getOrderStatus(activeOrder.value.redeem_no, activeQueryToken.value)
    activeOrder.value = res.order
    syncHistory(res.order)
    if (isTerminalStatus(res.order.status)) {
      stopPolling()
      clearActiveSession()
      return
    }
    if (res.order.status === 'review') {
      stopPolling()
      return
    }
    scheduleNextPoll(res.poll_interval_ms)
  } catch (err) {
    stopPolling()
    if (err instanceof RedeemApiError && (err.code === 'QUERY_TOKEN_INVALID' || err.code === 'QUERY_TOKEN_REQUIRED')) {
      clearActiveSession()
    }
    pollTimedOut.value = true
  }
}

async function handleVerify() {
  const raw = cardCodeInput.value.trim()
  if (!raw) return
  verifying.value = true
  verifyError.value = null
  mockMenuOpen.value = false
  try {
    const res = await activeClient.value.verifyCard(raw)
    verifiedData.value = res
    Object.keys(targetForm).forEach((k) => delete targetForm[k])
    for (const f of res.form_fields) {
      targetForm[f.key] = ''
    }
    parsedSession.value = null
    resetPrecheckState()
    confirmChecked.value = false
    submitError.value = ''
    currentIdempotencyKey = createIdempotencyKey()
    singleStep.value = 'confirm'
  } catch (err) {
    const isWarn =
      err instanceof RedeemApiError &&
      ['CARD_INACTIVE', 'CARD_PROCESSING', 'CARD_USED', 'CARD_FROZEN', 'ORDER_REVIEW', 'RATE_LIMITED'].includes(err.code)
    const suggestQuery =
      err instanceof RedeemApiError &&
      ['CARD_PROCESSING', 'CARD_USED', 'ORDER_REVIEW'].includes(err.code)
    verifyError.value = {
      message: resolveApiErrorMessage(err),
      tone: isWarn ? 'is-warn' : 'is-error',
      suggestQuery,
    }
  } finally {
    verifying.value = false
  }
}

async function handleSubmit() {
  if (!verifiedData.value || !canSubmitRedeem.value) return
  // Extra local guard before sending: in sandbox mode never transmit any non-demo session payload
  if (hasSessionField.value) {
    const sessionField = verifiedData.value.form_fields.find((f) => f.type === 'session_json')
    const check = parseSessionLocally(String(sessionField ? targetForm[sessionField.key] || '' : ''))
    if (!check || !check.ok) {
      parsedSession.value = check
      confirmChecked.value = false
      return
    }
  }
  submitting.value = true
  submitError.value = ''
  try {
    const payloadData: Record<string, string> = {}
    for (const f of verifiedData.value.form_fields) {
      payloadData[f.key] = String(targetForm[f.key] || '').trim()
    }
    if (!currentIdempotencyKey) {
      currentIdempotencyKey = createIdempotencyKey()
    }
    const res = await activeClient.value.submitRedeem(
      {
        verify_token: verifiedData.value.verify_token,
        target_data: payloadData,
        confirmed: true,
      },
      currentIdempotencyKey,
    )
    // Clear sensitive session credential from memory immediately upon submission
    for (const f of verifiedData.value.form_fields) {
      if (f.type === 'session_json') targetForm[f.key] = ''
    }
    parsedSession.value = null
    resetPrecheckState()
    confirmChecked.value = false

    activeOrder.value = res.order
    activeQueryToken.value = res.query_token
    pollAttempts = 0
    pollTimedOut.value = false
    singleStep.value = 'result'
    syncHistory(res.order)

    if (!isTerminalStatus(res.order.status)) {
      saveActiveSession({
        redeemNo: res.redeem_no,
        queryToken: res.query_token,
        expiresAt: res.query_token_expires_at,
      })
      scheduleNextPoll(res.poll_interval_ms)
    } else {
      clearActiveSession()
    }
  } catch (err) {
    submitError.value = resolveApiErrorMessage(err)
    if (err instanceof RedeemApiError && err.code === 'IDEMPOTENCY_CONFLICT') {
      currentIdempotencyKey = createIdempotencyKey()
    }
  } finally {
    submitting.value = false
  }
}

async function refreshActiveOrder() {
  if (!activeOrder.value || !activeQueryToken.value) return
  refreshingOrder.value = true
  pollTimedOut.value = false
  pollAttempts = 0
  try {
    const res = await activeClient.value.getOrderStatus(activeOrder.value.redeem_no, activeQueryToken.value)
    activeOrder.value = res.order
    syncHistory(res.order)
    if (isTerminalStatus(res.order.status)) {
      stopPolling()
      clearActiveSession()
    } else if (res.order.status === 'queued' || res.order.status === 'processing') {
      scheduleNextPoll(res.poll_interval_ms)
    }
  } catch {
    pollTimedOut.value = true
  } finally {
    refreshingOrder.value = false
  }
}

async function handleQuery() {
  querying.value = true
  queryError.value = ''
  try {
    const res =
      queryMode.value === 'card_code'
        ? await activeClient.value.queryRedeem({ mode: 'card_code', card_code: queryCardInput.value.trim() })
        : await activeClient.value.queryRedeem({
            mode: 'redeem_no',
            redeem_no: queryOrderNoInput.value.trim(),
            query_token: queryTokenInput.value.trim(),
          })
    queriedOrder.value = res.order
    syncHistory(res.order)
  } catch (err) {
    queriedOrder.value = null
    queryError.value = resolveApiErrorMessage(err)
  } finally {
    querying.value = false
  }
}

function pickHistoryItem(redeemNo: string) {
  activeTab.value = 'query'
  queryMode.value = 'redeem_no'
  queryOrderNoInput.value = redeemNo
  queryTokenInput.value = activeOrder.value?.redeem_no === redeemNo ? activeQueryToken.value : ''
  queryError.value = ''
}

function resetToVerify() {
  stopPolling()
  verifiedData.value = null
  Object.keys(targetForm).forEach((k) => delete targetForm[k])
  parsedSession.value = null
  sessionPasteHint.value = ''
  resetPrecheckState()
  submitError.value = ''
  verifyError.value = null
  supportHintVisible.value = false
  confirmChecked.value = false
  currentIdempotencyKey = ''
  singleStep.value = 'verify'
}

function startFreshRedeem() {
  stopPolling()
  clearActiveSession()
  cardCodeInput.value = ''
  activeOrder.value = null
  activeQueryToken.value = ''
  pollTimedOut.value = false
  resetToVerify()
}

function jumpToQueryWithCard() {
  queryMode.value = 'card_code'
  queryCardInput.value = cardCodeInput.value.trim()
  activeTab.value = 'query'
  void handleQuery()
}

function fillSampleCard(code: string) {
  mockMenuOpen.value = false
  if (activeTab.value === 'query') {
    queryMode.value = 'card_code'
    queryCardInput.value = code
    return
  }
  resetToVerify()
  cardCodeInput.value = code
}

function showSessionPasteHint(msg: string) {
  sessionPasteHint.value = msg
  if (sessionPasteHintTimer !== null) clearTimeout(sessionPasteHintTimer)
  sessionPasteHintTimer = setTimeout(() => {
    sessionPasteHint.value = ''
    sessionPasteHintTimer = null
  }, 3000)
}

async function pasteSessionValue(key: string) {
  try {
    const text = await navigator.clipboard.readText()
    if (!text || !text.trim()) {
      showSessionPasteHint(isEn.value ? 'Clipboard is empty.' : '剪贴板为空，请先复制 Session 内容。')
      return
    }
    onSessionInput(key, text)
  } catch {
    showSessionPasteHint(
      isEn.value
        ? 'Browser blocked clipboard access — click inside the box and press Ctrl+V.'
        : '浏览器未授予剪贴板读取权限，请点击输入框后按 Ctrl+V 粘贴。',
    )
  }
}

async function pasteCardCode(target: 'single' | 'query') {
  try {
    const text = await navigator.clipboard.readText()
    if (!text) return
    if (target === 'single') cardCodeInput.value = text.trim()
    else queryCardInput.value = text.trim()
  } catch {
    /* ignore */
  }
}

async function copyText(val: string, key: string) {
  try {
    await navigator.clipboard.writeText(val)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1600)
  } catch {
    /* ignore */
  }
}

function handleClearHistory() {
  clearRecentHistory()
  recentHistory.value = []
}

async function restoreSessionIfAny() {
  const saved = loadActiveSession()
  if (!saved) return
  try {
    const res = await activeClient.value.getOrderStatus(saved.redeemNo, saved.queryToken)
    activeOrder.value = res.order
    activeQueryToken.value = saved.queryToken
    singleStep.value = 'result'
    syncHistory(res.order)
    if (isTerminalStatus(res.order.status)) {
      clearActiveSession()
    } else if (res.order.status === 'queued' || res.order.status === 'processing') {
      scheduleNextPoll(res.poll_interval_ms)
    }
  } catch {
    clearActiveSession()
  }
}

const onDocClick = () => {
  mockMenuOpen.value = false
}

watch(
  () => props.useMock,
  () => {
    void activeClient.value.getPublicConfig().then((cfg) => {
      publicConfig.value = cfg
    }).catch(() => undefined)
  },
)

onMounted(async () => {
  document.addEventListener('click', onDocClick)
  recentHistory.value = loadRecentHistory()
  try {
    publicConfig.value = await activeClient.value.getPublicConfig()
  } catch {
    publicConfig.value = null
  }
  await restoreSessionIfAny()
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  stopPolling()
  if (sessionPasteHintTimer !== null) {
    clearTimeout(sessionPasteHintTimer)
    sessionPasteHintTimer = null
  }
})
</script>

<style scoped>
.rdm-spin {
  animation: rdm-rotate 1s linear infinite;
}
@keyframes rdm-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
