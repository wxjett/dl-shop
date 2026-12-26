import { parseSessionInput } from '../utils/session.ts'
import {
  RedeemApiError,
  type PrecheckAccountRequest,
  type PrecheckAccountResponse,
  type PublicConfigResponse,
  type QueryRedeemRequest,
  type QueryRedeemResponse,
  type RedeemApiClient,
  type RedeemOrderResponse,
  type RedeemOrderStatus,
  type RedeemOrderView,
  type SubmitRedeemRequest,
  type SubmitRedeemResponse,
  type TimelineStep,
  type VerifyCardResponse,
  type VerifyProductInfo,
} from '../types.ts'

export interface MockTestCardPreset {
  code: string
  scenario: 'success' | 'fail_release' | 'review_timeout' | 'slow_success' | 'inactive' | 'frozen' | 'used'
  label: string
  product: VerifyProductInfo
}

export const MOCK_TEST_CARDS: MockTestCardPreset[] = [
  {
    code: 'RDM-DEMO-OK01-9A2F',
    scenario: 'success',
    label: '模拟成功',
    product: {
      code: 'GPT-PLUS-1M',
      name: 'ChatGPT Plus 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
      description: '校验不消耗卡密，提交后在后台完成充值。',
    },
  },
  {
    code: 'RDM-DEMO-FAIL-4C8E',
    scenario: 'fail_release',
    label: '失败自动退卡',
    product: {
      code: 'GPT-PLUS-1M',
      name: 'ChatGPT Plus 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
      description: '明确未交付时自动释放卡密，支持核对后重试。',
    },
  },
  {
    code: 'RDM-DEMO-REVW-7B1D',
    scenario: 'review_timeout',
    label: '超时待核实',
    product: {
      code: 'GPT-PRO-1M',
      name: 'ChatGPT Pro 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
      description: '上游超时时进入 review（待核实）并保留卡密占用。',
    },
  },
  {
    code: 'RDM-DEMO-SLOW-5E3A',
    scenario: 'slow_success',
    label: '延迟后成功',
    product: {
      code: 'GPT-GO-1M',
      name: 'ChatGPT Go 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
    },
  },
  {
    code: 'RDM-DEMO-WAIT-2F6C',
    scenario: 'inactive',
    label: '未激活',
    product: {
      code: 'GPT-PLUS-1M',
      name: 'ChatGPT Plus 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
    },
  },
  {
    code: 'RDM-DEMO-FRZN-8D4B',
    scenario: 'frozen',
    label: '退款冻结中',
    product: {
      code: 'GPT-PLUS-1M',
      name: 'ChatGPT Plus 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
    },
  },
  {
    code: 'RDM-DEMO-USED-6A9E',
    scenario: 'used',
    label: '已兑换（可查单）',
    product: {
      code: 'GPT-PLUS-1M',
      name: 'ChatGPT Plus 月卡',
      duration_label: '1 个月会员',
      delivery_type: '自动直充（沙箱）',
    },
  },
]

interface InternalCardState {
  code: string
  mask: string
  scenario: MockTestCardPreset['scenario']
  status: 'inactive' | 'available' | 'reserved' | 'used' | 'frozen' | 'voided'
  product: VerifyProductInfo
  latestOrderNo?: string
}

interface InternalOrderState {
  redeemNo: string
  cardCode: string
  cardMask: string
  productName: string
  durationLabel: string
  targetMasked: string
  queryToken: string
  queryTokenExpiresAt: string
  scenario: MockTestCardPreset['scenario']
  pollCount: number
  status: RedeemOrderStatus
  canRetry: boolean
  cardReleased: boolean
  createdAt: string
  updatedAt: string
  errorCode?: RedeemOrderView['error_code']
  errorMessage?: string | null
  nextStep?: string | null
  deliveryRef?: string | null
}

function maskCardCode(code: string): string {
  const clean = code.trim().toUpperCase()
  if (clean.length <= 8) return `${clean.slice(0, 2)}****${clean.slice(-2)}`
  return `${clean.slice(0, 4)}****-****-${clean.slice(-4)}`
}

function maskEmailOrTarget(raw: string): string {
  const val = raw.trim()
  const at = val.indexOf('@')
  if (at > 1) {
    const local = val.slice(0, at)
    const domain = val.slice(at)
    const visible = local.length <= 2 ? local[0] : local.slice(0, 2)
    return `${visible}***${domain}`
  }
  if (val.length <= 4) return `${val.slice(0, 1)}***`
  return `${val.slice(0, 2)}***${val.slice(-2)}`
}

function randomHex(len: number): string {
  const chars = 'abcdef0123456789'
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

function buildTimeline(order: InternalOrderState): TimelineStep[] {
  const steps: TimelineStep[] = [
    {
      key: 'accepted',
      label: '已受理',
      state: 'done',
      at: order.createdAt,
      detail: order.redeemNo,
    },
    {
      key: 'delivering',
      label: order.status === 'processing' || order.status === 'queued' ? '正在充值' : '充值处理',
      state:
        order.status === 'queued'
          ? 'pending'
          : order.status === 'processing'
            ? 'active'
            : order.status === 'failed'
              ? 'error'
              : order.status === 'review'
                ? 'review'
                : 'done',
      at: order.status === 'queued' ? null : order.updatedAt,
      detail:
        order.status === 'queued'
          ? '正在排队处理中'
          : order.status === 'processing'
            ? '正在自动开通会员…'
            : order.status === 'failed'
              ? '本次未能完成充值'
              : order.status === 'review'
                ? '结果待确认，请勿重复兑换'
                : '已完成充值',
    },
    {
      key: 'completed',
      label:
        order.status === 'failed'
          ? order.cardReleased
            ? '已退卡'
            : '充值失败'
          : order.status === 'review'
            ? '结果待确认'
            : '已完成',
      state:
        order.status === 'succeeded' || (order.status === 'failed' && order.cardReleased)
          ? 'done'
          : order.status === 'failed'
            ? 'error'
            : order.status === 'review'
              ? 'review'
              : 'pending',
      at: order.status === 'succeeded' || order.status === 'failed' ? order.updatedAt : null,
      detail:
        order.status === 'succeeded'
          ? '会员权益已生效'
          : order.status === 'failed'
            ? order.cardReleased
              ? '卡密可重新使用'
              : '请凭兑换单号联系客服'
            : order.status === 'review'
              ? '确认后将自动完成或退回卡密'
              : '等待充值结果',
    },
  ]
  return steps
}

function toOrderView(order: InternalOrderState): RedeemOrderView {
  return {
    redeem_no: order.redeemNo,
    status: order.status,
    card_mask: order.cardMask,
    product_name: order.productName,
    duration_label: order.durationLabel,
    target_masked: order.targetMasked,
    can_retry: order.canRetry,
    card_released: order.cardReleased,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
    timeline: buildTimeline(order),
    result:
      order.status === 'succeeded'
        ? {
            summary: '模拟授权交付已成功完成（当前为前端联调沙箱，接入正式后端后由真实授权渠道返回）',
            delivery_ref: order.deliveryRef || `SBX-${order.redeemNo.slice(-8)}`,
            guide_steps: [
              '请检查目标接收邮箱中的官方确认/兑换指引通知。',
              '若客户端页面缓存了旧权益状态，请重新登录或刷新账户设置页查看。',
              '如需复查本次兑换结果，可使用「进度查询」输入完整卡密或保存的凭证查询。',
            ],
          }
        : null,
    error_code: order.errorCode ?? null,
    error_message: order.errorMessage ?? null,
    next_step: order.nextStep ?? null,
  }
}

export interface MockRedeemClientOptions {
  simulatedDelayMs?: number
}

export function createMockRedeemClient(options: MockRedeemClientOptions = {}): RedeemApiClient {
  const delayMs = options.simulatedDelayMs ?? 180
  const cards = new Map<string, InternalCardState>()
  const verifyTokens = new Map<string, { cardCode: string; expiresAt: number }>()
  const orders = new Map<string, InternalOrderState>()
  const idempotencyRecords = new Map<string, { fingerprint: string; redeemNo: string }>()

  const sleep = () => (delayMs > 0 ? new Promise((resolve) => setTimeout(resolve, delayMs)) : Promise.resolve())

  // Seed preset cards
  const seedNow = new Date().toISOString()
  for (const preset of MOCK_TEST_CARDS) {
    const initialStatus: InternalCardState['status'] =
      preset.scenario === 'inactive'
        ? 'inactive'
        : preset.scenario === 'frozen'
          ? 'frozen'
          : preset.scenario === 'used'
            ? 'used'
            : 'available'

    const state: InternalCardState = {
      code: preset.code,
      mask: maskCardCode(preset.code),
      scenario: preset.scenario,
      status: initialStatus,
      product: preset.product,
    }

    if (preset.scenario === 'used') {
      const redeemNo = 'RD202612260001'
      state.latestOrderNo = redeemNo
      orders.set(redeemNo, {
        redeemNo,
        cardCode: preset.code,
        cardMask: state.mask,
        productName: preset.product.name,
        durationLabel: preset.product.duration_label,
        targetMasked: 'us***@example.com',
        queryToken: 'qt_demo_used_0001',
        queryTokenExpiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
        scenario: 'used',
        pollCount: 99,
        status: 'succeeded',
        canRetry: false,
        cardReleased: false,
        createdAt: seedNow,
        updatedAt: seedNow,
        deliveryRef: 'SBX-0001DONE',
      })
    }

    cards.set(preset.code, state)
  }

  function advanceOrder(order: InternalOrderState) {
    if (order.status === 'succeeded' || order.status === 'failed' || order.status === 'review') {
      return
    }
    order.pollCount += 1
    order.updatedAt = new Date().toISOString()
    const card = cards.get(order.cardCode)

    if (order.scenario === 'success') {
      if (order.pollCount === 1) {
        order.status = 'processing'
      } else {
        order.status = 'succeeded'
        order.deliveryRef = `SBX-${randomHex(8).toUpperCase()}`
        if (card) card.status = 'used'
      }
      return
    }

    if (order.scenario === 'fail_release') {
      if (order.pollCount === 1) {
        order.status = 'processing'
      } else {
        order.status = 'failed'
        order.canRetry = true
        order.cardReleased = true
        order.errorCode = 'TARGET_INVALID'
        order.errorMessage = '失败原因：目标账号当前存在未到期订阅'
        order.nextStep = '本次未扣减卡密权益，该卡密可重新使用，更换账号或核对后可直接重新兑换。'
        if (card) card.status = 'available'
      }
      return
    }

    if (order.scenario === 'review_timeout') {
      if (order.pollCount === 1) {
        order.status = 'processing'
      } else {
        order.status = 'review'
        order.canRetry = false
        order.cardReleased = false
        order.errorCode = 'ORDER_REVIEW'
        order.errorMessage = '请勿重复兑换，系统正在后台继续同步结果'
        order.nextStep = '充值结果暂未返回，系统已为您暂存本次记录；请 2～5 分钟后点「复查进度」或凭兑换单号联系客服。'
      }
      return
    }

    if (order.scenario === 'slow_success') {
      if (order.pollCount <= 3) {
        order.status = 'processing'
      } else {
        order.status = 'succeeded'
        order.deliveryRef = `SBX-SLOW-${randomHex(6).toUpperCase()}`
        if (card) card.status = 'used'
      }
    }
  }

  return {
    isMock: true,

    async getPublicConfig(): Promise<PublicConfigResponse> {
      await sleep()
      return {
        maintenance: {
          enabled: false,
          message: '',
        },
        announcement: {
          enabled: false,
          level: 'info',
          text: '',
        },
        features: {
          single_redeem: true,
          status_query: true,
          batch_redeem: false,
        },
        captcha: {
          enabled: false,
          provider: 'none',
          site_key: '',
        },
      }
    },

    async verifyCard(cardCode: string): Promise<VerifyCardResponse> {
      await sleep()
      const normalized = cardCode.trim().toUpperCase()
      const card = cards.get(normalized)
      if (!card) {
        throw new RedeemApiError(404, {
          code: 'CARD_INVALID',
          message: '卡密无效或不存在，请检查是否多复制了空格或漏字。',
        })
      }

      if (card.status === 'inactive') {
        throw new RedeemApiError(409, {
          code: 'CARD_INACTIVE',
          message: '该卡密尚未激活，若刚购卡请稍等片刻后再试。',
        })
      }
      if (card.status === 'frozen') {
        throw new RedeemApiError(409, {
          code: 'CARD_FROZEN',
          message: '该卡密当前处于冻结状态（可能正在处理退款或人工复核），暂不可兑换。',
        })
      }
      if (card.status === 'voided') {
        throw new RedeemApiError(409, {
          code: 'CARD_VOIDED',
          message: '该卡密已作废，无法继续使用。',
        })
      }
      if (card.status === 'reserved') {
        const existing = card.latestOrderNo ? orders.get(card.latestOrderNo) : undefined
        throw new RedeemApiError(409, {
          code: existing?.status === 'review' ? 'ORDER_REVIEW' : 'CARD_PROCESSING',
          message:
            existing?.status === 'review'
              ? '该卡密关联的兑换单处于「待核实」状态，请前往进度查询核对或联系客服。'
              : '该卡密已有正在处理的兑换单，请前往进度查询查看实时状态。',
        })
      }
      if (card.status === 'used') {
        throw new RedeemApiError(409, {
          code: 'CARD_USED',
          message: '该卡密已完成兑换，如需复查交付结果请切换至「进度查询」。',
        })
      }

      const token = `vt_${randomHex(24)}`
      const expiresAt = Date.now() + 10 * 60 * 1000
      verifyTokens.set(token, { cardCode: card.code, expiresAt })

      return {
        verify_token: token,
        verify_expires_at: new Date(expiresAt).toISOString(),
        card_mask: card.mask,
        product: card.product,
        form_fields: [
          {
            key: 'session_json',
            label: '粘贴 ChatGPT Session',
            type: 'session_json',
            required: true,
            fetch_url: 'https://chatgpt.com/api/auth/session',
            placeholder:
              '获取与粘贴步骤：\n1. 请先在当前浏览器中登录您的 ChatGPT 账号，然后点击右上角「打开获取 Session」\n2. 在新打开的页面中按 Ctrl+A 全选，再按 Ctrl+C 复制全部内容\n3. 回到本页按 Ctrl+V 粘贴到此处（以 { 开头、} 结尾的完整内容）',
            helper: '凭据仅用于本次充值，完成后自动销毁。',
          },
        ],
        notices: [
          '校验阶段不消耗卡密，确认提交后才正式锁定并进入充值。',
        ],
      }
    },

    async submitRedeem(payload: SubmitRedeemRequest, idempotencyKey: string): Promise<SubmitRedeemResponse> {
      await sleep()
      if (!idempotencyKey || idempotencyKey.trim().length < 8) {
        throw new RedeemApiError(400, {
          code: 'INTERNAL_ERROR',
          message: '缺少有效的 Idempotency-Key 请求头。',
        })
      }

      const fingerprint = JSON.stringify({
        verify_token: payload.verify_token,
        target_data: payload.target_data,
        confirmed: payload.confirmed,
      })

      const prev = idempotencyRecords.get(idempotencyKey)
      if (prev) {
        if (prev.fingerprint !== fingerprint) {
          throw new RedeemApiError(409, {
            code: 'IDEMPOTENCY_CONFLICT',
            message: '检测到相同幂等键提交了不同的请求内容，请刷新后重试。',
          })
        }
        const existingOrder = orders.get(prev.redeemNo)
        if (existingOrder) {
          return {
            redeem_no: existingOrder.redeemNo,
            status: existingOrder.status,
            query_token: existingOrder.queryToken,
            query_token_expires_at: existingOrder.queryTokenExpiresAt,
            poll_interval_ms: 1500,
            order: toOrderView(existingOrder),
          }
        }
      }

      const vt = verifyTokens.get(payload.verify_token)
      if (!vt) {
        throw new RedeemApiError(400, {
          code: 'VERIFY_TOKEN_INVALID',
          message: '校验凭证无效，请重新验证卡密。',
        })
      }
      if (Date.now() > vt.expiresAt) {
        verifyTokens.delete(payload.verify_token)
        throw new RedeemApiError(400, {
          code: 'VERIFY_TOKEN_EXPIRED',
          message: '校验凭证已过期，请重新验证卡密后再提交。',
        })
      }

      let resolvedTarget = String(payload.target_data?.recipient_email || '').trim()
      const rawSession = String(payload.target_data?.session_json || '').trim()
      if (!resolvedTarget && rawSession) {
        const checked = parseSessionInput(rawSession, { sandboxOnly: true })
        if (!checked || !checked.ok) {
          throw new RedeemApiError(400, {
            code: 'TARGET_INVALID',
            message: checked && !checked.ok ? checked.error : '请使用固定测试 Session 样例。',
          })
        }
        resolvedTarget = checked.email
      }
      if (!resolvedTarget || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedTarget)) {
        throw new RedeemApiError(400, {
          code: 'TARGET_INVALID',
          message: '请提供有效的目标账号信息或完整 Session JSON。',
        })
      }

      const card = cards.get(vt.cardCode)
      if (!card || card.status !== 'available') {
        throw new RedeemApiError(409, {
          code: card?.status === 'frozen' ? 'CARD_FROZEN' : 'CARD_PROCESSING',
          message: '卡密状态已变更，当前不可提交兑换。',
        })
      }

      card.status = 'reserved'
      const now = new Date().toISOString()
      const redeemNo = `RD${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${randomHex(6).toUpperCase()}`
      const queryToken = `qt_${randomHex(28)}`
      const queryTokenExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()

      const order: InternalOrderState = {
        redeemNo,
        cardCode: card.code,
        cardMask: card.mask,
        productName: card.product.name,
        durationLabel: card.product.duration_label,
        targetMasked: maskEmailOrTarget(resolvedTarget),
        queryToken,
        queryTokenExpiresAt,
        scenario: card.scenario,
        pollCount: 0,
        status: 'queued',
        canRetry: false,
        cardReleased: false,
        createdAt: now,
        updatedAt: now,
      }

      card.latestOrderNo = redeemNo
      orders.set(redeemNo, order)
      idempotencyRecords.set(idempotencyKey, { fingerprint, redeemNo })
      verifyTokens.delete(payload.verify_token)

      return {
        redeem_no: redeemNo,
        status: order.status,
        query_token: queryToken,
        query_token_expires_at: queryTokenExpiresAt,
        poll_interval_ms: 1500,
        order: toOrderView(order),
      }
    },

    async getOrderStatus(redeemNo: string, queryToken: string): Promise<RedeemOrderResponse> {
      await sleep()
      if (!queryToken || !queryToken.trim()) {
        throw new RedeemApiError(401, {
          code: 'QUERY_TOKEN_REQUIRED',
          message: '查询进度必须携带有效查询凭证。',
        })
      }

      const order = orders.get(redeemNo.trim())
      if (!order) {
        throw new RedeemApiError(404, {
          code: 'ORDER_NOT_FOUND',
          message: '未找到对应的兑换单记录。',
        })
      }

      if (order.queryToken !== queryToken.trim()) {
        throw new RedeemApiError(401, {
          code: 'QUERY_TOKEN_INVALID',
          message: '查询凭证无效或已过期，请通过「进度查询」输入完整卡密恢复查询。',
        })
      }

      advanceOrder(order)
      return {
        order: toOrderView(order),
        poll_interval_ms: 1500,
      }
    },

    async queryRedeem(payload: QueryRedeemRequest): Promise<QueryRedeemResponse> {
      await sleep()
      let order: InternalOrderState | undefined

      if (payload.mode === 'card_code') {
        const normalized = payload.card_code.trim().toUpperCase()
        const card = cards.get(normalized)
        if (!card) {
          throw new RedeemApiError(404, {
            code: 'CARD_INVALID',
            message: '未找到该卡密，请检查输入是否正确。',
          })
        }
        if (!card.latestOrderNo) {
          if (card.status === 'inactive') {
            throw new RedeemApiError(409, {
              code: 'CARD_INACTIVE',
              message: '该卡密尚未激活，暂无兑换记录。',
            })
          }
          if (card.status === 'frozen') {
            throw new RedeemApiError(409, {
              code: 'CARD_FROZEN',
              message: '该卡密当前已被冻结，暂无可查询的兑换单。',
            })
          }
          throw new RedeemApiError(404, {
            code: 'ORDER_NOT_FOUND',
            message: '该卡密尚未发起过兑换，请先在「单张兑换」提交核销。',
          })
        }
        order = orders.get(card.latestOrderNo)
      } else {
        if (!payload.query_token || !payload.query_token.trim()) {
          throw new RedeemApiError(401, {
            code: 'QUERY_TOKEN_REQUIRED',
            message: '仅凭兑换单号无法查单，请同时填写查询凭证，或切换为输入完整卡密查询。',
          })
        }
        const candidate = orders.get(payload.redeem_no.trim())
        if (!candidate) {
          throw new RedeemApiError(404, {
            code: 'ORDER_NOT_FOUND',
            message: '未找到对应的兑换单，请核对单号与查询凭证。',
          })
        }
        if (candidate.queryToken !== payload.query_token.trim()) {
          throw new RedeemApiError(401, {
            code: 'QUERY_TOKEN_INVALID',
            message: '查询凭证不匹配或已过期，请使用完整卡密恢复查询。',
          })
        }
        order = candidate
      }

      if (!order) {
        throw new RedeemApiError(404, {
          code: 'ORDER_NOT_FOUND',
          message: '未找到兑换单记录。',
        })
      }

      advanceOrder(order)
      return {
        order: toOrderView(order),
        query_token: order.queryToken,
        query_token_expires_at: order.queryTokenExpiresAt,
        poll_interval_ms: 1500,
      }
    },

    async precheckAccount(payload: PrecheckAccountRequest): Promise<PrecheckAccountResponse> {
      await sleep()
      const verify = verifyTokens.get(payload.verify_token)
      if (!verify || verify.expiresAt <= Date.now()) {
        throw new RedeemApiError(401, {
          code: 'VERIFY_TOKEN_EXPIRED',
          message: '卡密校验凭证已失效，请重新验证卡密。',
        })
      }
      const rawSession = String(payload.target_data?.session_json || '').trim()
      const parsed = parseSessionInput(rawSession, { sandboxOnly: false })
      if (!parsed || !parsed.ok) {
        return {
          status: 'invalid',
          precheck_mode: 'degrade',
          account_email: '',
          can_submit: false,
          reason:
            'Session 可能已过期或无效，请在浏览器重新登录 ChatGPT 后，点击右上角「打开获取 Session」重新复制粘贴。',
        }
      }
      const card = cards.get(verify.cardCode)
      const stackable = Boolean(card?.product.stackable)
      const email = parsed.email.toLowerCase()
      if (email.includes('abnormal') || email.includes('banned')) {
        return {
          status: 'blocked',
          precheck_mode: 'degrade',
          account_email: parsed.email,
          account_status: 'abnormal',
          current_plan: null,
          subscription_active: null,
          stackable,
          can_submit: false,
          reason: '目标账号状态异常（可能处于封禁或受限状态），暂不可充值，请检查账号或更换其他账号后重试。',
        }
      }
      if (email.includes('plus')) {
        if (!stackable) {
          return {
            status: 'blocked',
            precheck_mode: 'degrade',
            account_email: parsed.email,
            account_status: 'active',
            current_plan: 'plus',
            subscription_active: true,
            expires_at: '2027-01-20',
            stackable: false,
            can_submit: false,
            reason:
              '该账号存在未到期订阅（到期日 2027-01-20），当前商品仅支持免费版（无有效订阅）账号充值，请更换账号后重试。',
          }
        }
        return {
          status: 'passed',
          precheck_mode: 'degrade',
          account_email: parsed.email,
          account_status: 'active',
          current_plan: 'plus',
          subscription_active: true,
          expires_at: '2027-01-20',
          stackable: true,
          can_submit: true,
          reason: '当前账号已有订阅（到期日 2027-01-20），当前商品支持覆盖现有订阅，核对无误后可继续充值。',
        }
      }
      if (email.includes('strict')) {
        return {
          status: 'degraded',
          precheck_mode: 'strict',
          account_email: parsed.email,
          stackable,
          can_submit: false,
          require_free_confirm: false,
          reason: '账号状态暂未自动核验，当前商品需核验通过后方可提交，请稍后点击下方「重新检测」。',
        }
      }
      if (email.includes('busy')) {
        return {
          status: 'degraded',
          precheck_mode: 'degrade',
          account_email: parsed.email,
          stackable,
          can_submit: true,
          require_free_confirm: !stackable,
          reason: stackable
            ? '账号状态暂未自动核验，请确认目标邮箱无误后提交，或稍后点击重新检测。'
            : '账号状态暂未自动核验，请确认该账号当前无有效会员后提交，或稍后点击重新检测。',
        }
      }
      return {
        status: 'passed',
        precheck_mode: 'degrade',
        account_email: parsed.email,
        account_status: 'active',
        current_plan: 'free',
        subscription_active: false,
        stackable,
        can_submit: true,
      }
    },
  }
}
