import type { RedeemErrorCode, RedeemLocale, RedeemOrderStatus } from '../types.ts'

export interface RedeemCopy {
  eyebrow: string
  pageTitle: string
  pageSubtitle: string
  sandboxBadge: string
  sandboxHint: string
  tabSingle: string
  tabQuery: string
  stepVerify: string
  stepConfirm: string
  stepResult: string
  cardInputLabel: string
  cardInputPlaceholder: string
  cardInputHint: string
  pasteBtn: string
  verifyBtn: string
  verifyingBtn: string
  changeCardBtn: string
  productLabel: string
  durationLabel: string
  deliveryLabel: string
  maskedCardLabel: string
  confirmCheckboxPrefix: string
  submitBtn: string
  submittingBtn: string
  statusLabels: Record<RedeemOrderStatus, string>
  orderNoLabel: string
  targetLabel: string
  updatedAtLabel: string
  timelineTitle: string
  resultTitle: string
  deliveryRefLabel: string
  copyRefBtn: string
  copiedText: string
  pollTimeoutTitle: string
  pollTimeoutDesc: string
  manualRefreshBtn: string
  retryWithCardBtn: string
  newRedeemBtn: string
  goQueryBtn: string
  queryModeCard: string
  queryModeOrder: string
  queryCardPlaceholder: string
  queryOrderNoLabel: string
  queryOrderNoPlaceholder: string
  queryTokenLabel: string
  queryTokenPlaceholder: string
  queryTokenNote: string
  queryBtn: string
  queryingBtn: string
  saveTokenBannerTitle: string
  saveTokenBannerDesc: string
  copyTokenBtn: string
  noticesTitle: string
  staticNotices: string[]
  maintenanceDefaultMsg: string
  historyTitle: string
  historyEmpty: string
  historyClearBtn: string
  historyHint: string
  errorMessages: Record<RedeemErrorCode, string>
}

const zhCN: RedeemCopy = {
  eyebrow: 'SELF-SERVICE REDEEM',
  pageTitle: '卡密自助兑换',
  pageSubtitle: '输入卡密校验商品与期限后即可提交兑换，无需登录即可追踪进度。',
  sandboxBadge: '沙箱联调模式',
  sandboxHint: '当前运行在本地模拟数据模式，后端上线后切为真实 /redeem-api/v1 接口。点击下方样例卡密可一键填入测试：',
  tabSingle: '卡密兑换',
  tabQuery: '状态查询',
  stepVerify: '1. 校验卡密',
  stepConfirm: '2. 确认信息',
  stepResult: '3. 进度与结果',
  cardInputLabel: '卡密',
  cardInputPlaceholder: '请输入或粘贴完整卡密',
  cardInputHint: '输入卡密核对对应套餐，校验阶段不消耗卡密。',
  pasteBtn: '粘贴',
  verifyBtn: '验证卡密',
  verifyingBtn: '正在校验…',
  changeCardBtn: '更换卡密',
  productLabel: '对应商品',
  durationLabel: '有效期 / 规格',
  deliveryLabel: '交付方式',
  maskedCardLabel: '卡密掩码',
  confirmCheckboxPrefix: '我已核对商品套餐与目标充值账号无误，确认提交充值',
  submitBtn: '确认提交充值',
  submittingBtn: '正在提交…',
  statusLabels: {
    queued: '排队中',
    processing: '处理中',
    succeeded: '已成功',
    failed: '兑换失败',
    review: '待核实',
  },
  orderNoLabel: '兑换单号',
  targetLabel: '充值账号',
  updatedAtLabel: '更新时间',
  timelineTitle: '处理进度',
  resultTitle: '充值结果',
  deliveryRefLabel: '回执号',
  copyRefBtn: '复制回执号',
  copiedText: '已复制',
  pollTimeoutTitle: '实时同步已暂停，充值结果待确认',
  pollTimeoutDesc: '当前处理耗时较长，请勿重复兑换。您可以点击「刷新进度」，或稍后在「状态查询」输入卡密复查。',
  manualRefreshBtn: '刷新进度',
  retryWithCardBtn: '重新兑换',
  newRedeemBtn: '兑换下一张',
  goQueryBtn: '查看兑换结果',
  queryModeCard: '按完整卡密查询',
  queryModeOrder: '按单号 + 查询凭证',
  queryCardPlaceholder: '请输入完整卡密以恢复最新脱敏进度',
  queryOrderNoLabel: '兑换单号',
  queryOrderNoPlaceholder: '例如 RD20261226XXXXXX',
  queryTokenLabel: '查询凭证（必填）',
  queryTokenPlaceholder: '粘贴提交时保存的短期查询凭证',
  queryTokenNote: '为保护隐私，仅凭单号无法查单，需配合查询凭证或直接输入完整卡密。',
  queryBtn: '查询进度',
  queryingBtn: '查询中…',
  saveTokenBannerTitle: '已自动保存同页恢复凭证（刷新不丢进度）',
  saveTokenBannerDesc: '若需换浏览器查单，可复制当前查询凭证或保留完整卡密。订单结束后本页凭证会自动清除。',
  copyTokenBtn: '复制查询凭证',
  noticesTitle: '兑换须知',
  staticNotices: [
    '请妥善保管您的卡密，切勿向他人透露或在公开渠道分享。',
    '提交充值前请仔细核对账号信息，避免充错账号。',
    '确认充值失败后将自动退卡，如遇异常请通过「状态查询」查看进度或联系购卡商家。',
  ],
  maintenanceDefaultMsg: '系统正在维护中，暂时暂停新卡密兑换，已提交订单仍可在「状态查询」查看进度。',
  historyTitle: '最近记录',
  historyEmpty: '暂无记录',
  historyClearBtn: '清空',
  historyHint: '仅保存掩码和单号，复查进度时仍需输入完整卡密或凭证。',
  errorMessages: {
    CARD_INVALID: '卡密无效或不存在，请检查是否输入有误。',
    CARD_INACTIVE: '卡密尚未激活，若刚购卡请稍等片刻后重试。',
    CARD_PROCESSING: '该卡密正在处理中，请前往「进度查询」查看最新状态。',
    CARD_USED: '该卡密已完成兑换，请前往「进度查询」查看结果。',
    CARD_FROZEN: '该卡密已冻结（可能正在退款审核），暂不可兑换。',
    CARD_VOIDED: '该卡密已作废，无法使用。',
    CARD_EXPIRED: '该卡密已过期，请联系售卡商家。',
    VERIFY_TOKEN_INVALID: '校验凭证无效，请重新验证卡密。',
    VERIFY_TOKEN_EXPIRED: '校验凭证已过期，请重新验证卡密。',
    TARGET_INVALID: '请检查目标接收信息格式是否正确。',
    IDEMPOTENCY_CONFLICT: '重复提交的参数不一致，请刷新页面后重试。',
    QUERY_TOKEN_REQUIRED: '查单必须携带查询凭证或输入完整卡密。',
    QUERY_TOKEN_INVALID: '查询凭证无效或已过期，请改用完整卡密重新查询。',
    ORDER_NOT_FOUND: '未找到对应的兑换单，请核对卡密或单号。',
    ORDER_REVIEW: '当前充值结果待确认，请勿重复兑换，稍后可在「状态查询」复查或联系客服。',
    RATE_LIMITED: '操作过于频繁，请稍等片刻再试。',
    INTERNAL_ERROR: '服务暂时繁忙，请稍后通过「进度查询」确认状态，切勿重复提交。',
  },
}

const zhTW: RedeemCopy = {
  ...zhCN,
  pageTitle: '卡密自助兌換',
  pageSubtitle: '輸入卡密校驗商品與期限後即可提交兌換，無需登入即可追蹤進度。',
  sandboxBadge: '沙箱聯調模式',
  sandboxHint: '目前為本地模擬資料模式，後端上線後切為真實 /redeem-api/v1 介面。點擊下方測試卡可一鍵填入：',
  tabSingle: '卡密兌換',
  tabQuery: '狀態查詢',
  stepVerify: '1. 校驗卡密',
  stepConfirm: '2. 確認資訊',
  stepResult: '3. 進度與結果',
  cardInputPlaceholder: '請輸入或貼上完整卡密',
  cardInputHint: '輸入卡密核對對應套餐，校驗階段不消耗卡密。',
  pasteBtn: '貼上',
  verifyBtn: '驗證卡密',
  verifyingBtn: '校驗中…',
  changeCardBtn: '更換卡密',
  productLabel: '對應商品',
  durationLabel: '有效期 / 規格',
  deliveryLabel: '交付方式',
  maskedCardLabel: '卡密遮罩',
  confirmCheckboxPrefix: '我已核對商品套餐與目標充值帳號無誤，確認提交充值',
  submitBtn: '確認提交充值',
  submittingBtn: '提交中…',
  statusLabels: {
    queued: '排隊中',
    processing: '處理中',
    succeeded: '已成功',
    failed: '兌換失敗',
    review: '待核實',
  },
  orderNoLabel: '兌換單號',
  targetLabel: '充值帳號',
  updatedAtLabel: '更新時間',
  timelineTitle: '處理進度',
  resultTitle: '充值結果',
  deliveryRefLabel: '回執號',
  copyRefBtn: '複製回執號',
  copiedText: '已複製',
  pollTimeoutTitle: '即時同步已暫停，充值結果待確認',
  pollTimeoutDesc: '目前處理耗時較長，請勿重複兌換。您可以點擊「重新整理進度」，或稍後使用卡密查詢。',
  manualRefreshBtn: '重新整理進度',
  retryWithCardBtn: '重新兌換',
  newRedeemBtn: '兌換下一張',
  goQueryBtn: '查看兌換結果',
  queryModeCard: '按完整卡密查詢',
  queryModeOrder: '按單號 + 查詢憑證',
  queryBtn: '查詢進度',
  queryingBtn: '查詢中…',
  noticesTitle: '兌換須知',
  staticNotices: [
    '請妥善保管您的卡密，切勿向他人透露或在公開管道分享。',
    '提交充值前請仔細核對帳號資訊，避免充錯帳號。',
    '確認充值失敗後將自動退卡，如遇異常請透過「狀態查詢」查看進度或聯繫購卡商家。',
  ],
  maintenanceDefaultMsg: '系統正在維護中，暫時暫停新卡密兌換，已提交訂單仍可在「狀態查詢」查看進度。',
  historyTitle: '最近紀錄',
  historyEmpty: '暫無紀錄',
  historyClearBtn: '清空',
}

const enUS: RedeemCopy = {
  eyebrow: 'SELF-SERVICE REDEEM',
  pageTitle: 'Card Redemption',
  pageSubtitle: 'Verify your card code to inspect entitlement details and track fulfillment without signing in.',
  sandboxBadge: 'Sandbox Mode',
  sandboxHint: 'Running against local mock data until /redeem-api/v1 is live. Click a sample card to test:',
  tabSingle: 'Redeem Card',
  tabQuery: 'Check Status',
  stepVerify: '1. Verify',
  stepConfirm: '2. Confirm',
  stepResult: '3. Status',
  cardInputLabel: 'Card Code',
  cardInputPlaceholder: 'Enter or paste your full card code',
  cardInputHint: 'Verification never consumes your card. Codes are sent in POST bodies only and never placed in URLs.',
  pasteBtn: 'Paste',
  verifyBtn: 'Verify Card',
  verifyingBtn: 'Verifying…',
  changeCardBtn: 'Change Card',
  productLabel: 'Product',
  durationLabel: 'Validity / Plan',
  deliveryLabel: 'Delivery Method',
  maskedCardLabel: 'Masked Card',
  confirmCheckboxPrefix: 'I confirm the product details and delivery target above are accurate (no third-party password or session is collected).',
  submitBtn: 'Submit Redemption',
  submittingBtn: 'Submitting…',
  statusLabels: {
    queued: 'Queued',
    processing: 'Processing',
    succeeded: 'Succeeded',
    failed: 'Failed',
    review: 'Pending',
  },
  orderNoLabel: 'Redeem No',
  targetLabel: 'Target Account',
  updatedAtLabel: 'Updated',
  timelineTitle: 'Progress',
  resultTitle: 'Fulfillment Result & Next Steps',
  deliveryRefLabel: 'Reference',
  copyRefBtn: 'Copy Ref',
  copiedText: 'Copied',
  pollTimeoutTitle: 'Live polling paused — verification pending',
  pollTimeoutDesc: 'Processing is taking longer than expected. Do not resubmit; refresh manually or check status later with your full card code.',
  manualRefreshBtn: 'Refresh Status',
  retryWithCardBtn: 'Verify & Retry',
  newRedeemBtn: 'Redeem Another Card',
  goQueryBtn: 'Check Status',
  queryModeCard: 'By Full Card Code',
  queryModeOrder: 'By Order No + Token',
  queryCardPlaceholder: 'Enter full card code to restore status',
  queryOrderNoLabel: 'Redeem No',
  queryOrderNoPlaceholder: 'e.g. RD20261226XXXXXX',
  queryTokenLabel: 'Query Token (Required)',
  queryTokenPlaceholder: 'Paste your short-lived query token',
  queryTokenNote: 'Order numbers alone do not authorize access. Provide your query token or full card code.',
  queryBtn: 'Check Status',
  queryingBtn: 'Checking…',
  saveTokenBannerTitle: 'Same-tab recovery token saved',
  saveTokenBannerDesc: 'Refreshing this tab restores progress automatically. Copy the token if you need to check from another device.',
  copyTokenBtn: 'Copy Token',
  noticesTitle: 'Redemption Guidelines',
  staticNotices: [
    'Keep your card code private and never share it in public channels.',
    'Double-check your target account details before submitting to avoid recharging the wrong account.',
    'Confirmed failed recharges automatically release your card. If anything looks unusual, check "Check Status" or contact your seller.',
  ],
  maintenanceDefaultMsg: 'New redemptions are temporarily paused for maintenance. Existing orders can still be tracked in Check Status.',
  historyTitle: 'Recent Local Records',
  historyEmpty: 'No recent records on this device. Only masked card info and order numbers are saved.',
  historyClearBtn: 'Clear',
  historyHint: 'Raw card codes and query tokens are never stored in history.',
  errorMessages: {
    CARD_INVALID: 'Invalid card code. Please check for typos or extra spaces.',
    CARD_INACTIVE: 'Card is not activated yet. If you just paid, please wait a moment and try again.',
    CARD_PROCESSING: 'This card is currently being processed. Switch to Check Status.',
    CARD_USED: 'This card has already been redeemed. Switch to Check Status to view the result.',
    CARD_FROZEN: 'This card is frozen (e.g. refund review) and cannot be redeemed now.',
    CARD_VOIDED: 'This card has been voided and is no longer valid.',
    CARD_EXPIRED: 'This card has expired. Please contact your seller.',
    VERIFY_TOKEN_INVALID: 'Verification token is invalid. Please verify the card again.',
    VERIFY_TOKEN_EXPIRED: 'Verification expired. Please verify the card again.',
    TARGET_INVALID: 'Please check the format of your delivery target.',
    IDEMPOTENCY_CONFLICT: 'Conflicting duplicate submission detected. Refresh and try again.',
    QUERY_TOKEN_REQUIRED: 'A query token or full card code is required to check status.',
    QUERY_TOKEN_INVALID: 'Query token is invalid or expired. Use your full card code instead.',
    ORDER_NOT_FOUND: 'Redemption order not found.',
    ORDER_REVIEW: 'This order is pending verification. Your card remains reserved to prevent duplicate fulfillment.',
    RATE_LIMITED: 'Too many requests. Please wait a moment and try again.',
    INTERNAL_ERROR: 'Service busy. Please check status later instead of resubmitting.',
  },
}

const dict: Record<RedeemLocale, RedeemCopy> = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'en-US': enUS,
}

export function getRedeemCopy(locale?: string): RedeemCopy {
  if (locale === 'zh-TW') return dict['zh-TW']
  if (locale === 'en-US' || locale?.startsWith('en')) return dict['en-US']
  return dict['zh-CN']
}
