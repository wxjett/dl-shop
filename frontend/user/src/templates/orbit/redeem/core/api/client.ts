import {
  RedeemApiError,
  type PrecheckAccountRequest,
  type PrecheckAccountResponse,
  type PublicConfigResponse,
  type QueryRedeemRequest,
  type QueryRedeemResponse,
  type RedeemApiClient,
  type RedeemApiErrorPayload,
  type RedeemOrderResponse,
  type SubmitRedeemRequest,
  type SubmitRedeemResponse,
  type VerifyCardResponse,
} from '../types.ts'

export interface HttpRedeemClientOptions {
  apiBase?: string
  fetchImpl?: typeof fetch
}

function normalizeBase(base: string): string {
  return base.replace(/\/+$/, '')
}

async function parseJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export function createHttpRedeemClient(options: HttpRedeemClientOptions = {}): RedeemApiClient {
  const apiBase = normalizeBase(options.apiBase || '/redeem-api/v1')
  const fetchFn = options.fetchImpl ?? globalThis.fetch.bind(globalThis)

  async function request<T>(path: string, init: RequestInit): Promise<T> {
    const res = await fetchFn(`${apiBase}${path}`, {
      ...init,
      credentials: 'omit',
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers || {}),
      },
    })

    const body = await parseJsonSafe(res)
    if (!res.ok) {
      const payload: RedeemApiErrorPayload =
        body && typeof body === 'object' && 'code' in body
          ? (body as RedeemApiErrorPayload)
          : {
              code: res.status === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR',
              message: `Request failed with status ${res.status}`,
            }
      throw new RedeemApiError(res.status, payload)
    }

    return body as T
  }

  return {
    isMock: false,

    getPublicConfig(): Promise<PublicConfigResponse> {
      return request<PublicConfigResponse>('/public/config', { method: 'GET' })
    },

    verifyCard(cardCode: string): Promise<VerifyCardResponse> {
      return request<VerifyCardResponse>('/redeem/verify', {
        method: 'POST',
        body: JSON.stringify({ card_code: cardCode.trim() }),
      })
    },

    precheckAccount(payload: PrecheckAccountRequest): Promise<PrecheckAccountResponse> {
      return request<PrecheckAccountResponse>('/redeem/precheck', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },

    submitRedeem(payload: SubmitRedeemRequest, idempotencyKey: string): Promise<SubmitRedeemResponse> {
      return request<SubmitRedeemResponse>('/redeem/submit', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload),
      })
    },

    getOrderStatus(redeemNo: string, queryToken: string): Promise<RedeemOrderResponse> {
      if (!queryToken.trim()) {
        return Promise.reject(
          new RedeemApiError(401, {
            code: 'QUERY_TOKEN_REQUIRED',
            message: 'Missing query token header',
          }),
        )
      }
      return request<RedeemOrderResponse>(`/redeem/orders/${encodeURIComponent(redeemNo)}`, {
        method: 'GET',
        headers: { 'X-Redeem-Query-Token': queryToken },
      })
    },

    queryRedeem(payload: QueryRedeemRequest): Promise<QueryRedeemResponse> {
      return request<QueryRedeemResponse>('/redeem/query', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
  }
}
