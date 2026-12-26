export type RedeemLocale = 'zh-CN' | 'zh-TW' | 'en-US'

export type RedeemHostMode = 'embedded' | 'standalone'

export type RedeemOrderStatus =
  | 'queued'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'review'

export type RedeemErrorCode =
  | 'CARD_INVALID'
  | 'CARD_INACTIVE'
  | 'CARD_PROCESSING'
  | 'CARD_USED'
  | 'CARD_FROZEN'
  | 'CARD_VOIDED'
  | 'CARD_EXPIRED'
  | 'VERIFY_TOKEN_INVALID'
  | 'VERIFY_TOKEN_EXPIRED'
  | 'TARGET_INVALID'
  | 'IDEMPOTENCY_CONFLICT'
  | 'QUERY_TOKEN_REQUIRED'
  | 'QUERY_TOKEN_INVALID'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_REVIEW'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'

export interface PublicConfigResponse {
  maintenance: {
    enabled: boolean
    message?: string
  }
  announcement: {
    enabled: boolean
    level?: 'info' | 'warn'
    text?: string
  }
  features: {
    single_redeem: boolean
    status_query: boolean
    batch_redeem: boolean
  }
  captcha: {
    enabled: boolean
    provider?: 'none' | 'turnstile'
    site_key?: string
  }
}

export interface FormFieldOption {
  label: string
  value: string
}

export interface FormFieldSpec {
  key: string
  label: string
  type: 'email' | 'text' | 'select' | 'session_json'
  required: boolean
  placeholder?: string
  helper?: string
  pattern?: string
  fetch_url?: string
  options?: FormFieldOption[]
}

export type PrecheckMode = 'off' | 'degrade' | 'strict'

export type PrecheckStatus = 'passed' | 'blocked' | 'invalid' | 'degraded'

export interface VerifyProductInfo {
  code: string
  name: string
  duration_label: string
  delivery_type: string
  stackable?: boolean
  precheck_mode?: PrecheckMode
  description?: string
}

export interface PrecheckAccountRequest {
  verify_token: string
  target_data: Record<string, string>
}

export interface PrecheckAccountResponse {
  status: PrecheckStatus
  precheck_mode?: PrecheckMode
  account_email: string
  account_status?: string | null
  current_plan?: string | null
  subscription_active?: boolean | null
  expires_at?: string | null
  stackable?: boolean
  can_submit: boolean
  require_free_confirm?: boolean
  reason?: string | null
  warnings?: string[]
}

export interface VerifyCardResponse {
  verify_token: string
  verify_expires_at: string
  card_mask: string
  product: VerifyProductInfo
  form_fields: FormFieldSpec[]
  notices?: string[]
}

export interface SubmitRedeemRequest {
  verify_token: string
  target_data: Record<string, string>
  confirmed: true
}

export interface TimelineStep {
  key: string
  label: string
  state: 'done' | 'active' | 'pending' | 'error' | 'review'
  at?: string | null
  detail?: string | null
}

export interface RedeemResultPayload {
  summary: string
  delivery_ref?: string | null
  guide_steps: string[]
}

export interface RedeemOrderView {
  redeem_no: string
  status: RedeemOrderStatus
  card_mask: string
  product_name: string
  duration_label: string
  target_masked: string
  can_retry: boolean
  card_released: boolean
  created_at: string
  updated_at: string
  timeline: TimelineStep[]
  result?: RedeemResultPayload | null
  error_code?: RedeemErrorCode | null
  error_message?: string | null
  next_step?: string | null
}

export interface SubmitRedeemResponse {
  redeem_no: string
  status: RedeemOrderStatus
  query_token: string
  query_token_expires_at: string
  poll_interval_ms: number
  order: RedeemOrderView
}

export interface RedeemOrderResponse {
  order: RedeemOrderView
  poll_interval_ms: number
}

export type QueryRedeemRequest =
  | {
      mode: 'card_code'
      card_code: string
    }
  | {
      mode: 'redeem_no'
      redeem_no: string
      query_token: string
    }

export interface QueryRedeemResponse {
  order: RedeemOrderView
  query_token: string
  query_token_expires_at: string
  poll_interval_ms: number
}

export interface RedeemApiErrorPayload {
  code: RedeemErrorCode
  message: string
  retry_after_seconds?: number | null
  order?: RedeemOrderView | null
}

export class RedeemApiError extends Error {
  readonly code: RedeemErrorCode
  readonly httpStatus: number
  readonly retryAfterSeconds?: number | null
  readonly order?: RedeemOrderView | null

  constructor(httpStatus: number, payload: RedeemApiErrorPayload) {
    super(payload.message || payload.code)
    this.name = 'RedeemApiError'
    this.httpStatus = httpStatus
    this.code = payload.code
    this.retryAfterSeconds = payload.retry_after_seconds
    this.order = payload.order
  }
}

export interface RedeemApiClient {
  readonly isMock: boolean
  getPublicConfig(): Promise<PublicConfigResponse>
  verifyCard(cardCode: string): Promise<VerifyCardResponse>
  precheckAccount?(payload: PrecheckAccountRequest): Promise<PrecheckAccountResponse>
  submitRedeem(payload: SubmitRedeemRequest, idempotencyKey: string): Promise<SubmitRedeemResponse>
  getOrderStatus(redeemNo: string, queryToken: string): Promise<RedeemOrderResponse>
  queryRedeem(payload: QueryRedeemRequest): Promise<QueryRedeemResponse>
}

export interface ActiveSessionRecord {
  redeemNo: string
  queryToken: string
  expiresAt: string
}

export interface RecentHistoryRecord {
  redeemNo: string
  cardMask: string
  productName: string
  status: RedeemOrderStatus
  updatedAt: string
}
