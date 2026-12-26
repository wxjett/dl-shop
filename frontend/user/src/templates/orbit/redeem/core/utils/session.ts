import type {
  ActiveSessionRecord,
  RecentHistoryRecord,
  RedeemOrderStatus,
} from '../types.ts'

const ACTIVE_SESSION_KEY = 'dl_redeem_active_session_v1'
const RECENT_HISTORY_KEY = 'dl_redeem_recent_history_v1'
const MAX_HISTORY_ITEMS = 8

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function getSessionStore(custom?: KeyValueStorage | null): KeyValueStorage | null {
  if (custom !== undefined) return custom
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null
  } catch {
    return null
  }
}

function getLocalStore(custom?: KeyValueStorage | null): KeyValueStorage | null {
  if (custom !== undefined) return custom
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function isTerminalStatus(status: RedeemOrderStatus): boolean {
  return status === 'succeeded' || status === 'failed'
}

export function saveActiveSession(record: ActiveSessionRecord, storage?: KeyValueStorage | null): void {
  const store = getSessionStore(storage)
  if (!store) return
  try {
    store.setItem(ACTIVE_SESSION_KEY, JSON.stringify(record))
  } catch {
    /* ignore quota/security errors */
  }
}

export function loadActiveSession(
  storage?: KeyValueStorage | null,
  nowMs: number = Date.now(),
): ActiveSessionRecord | null {
  const store = getSessionStore(storage)
  if (!store) return null
  try {
    const raw = store.getItem(ACTIVE_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ActiveSessionRecord>
    if (!parsed?.redeemNo || !parsed?.queryToken || !parsed?.expiresAt) {
      store.removeItem(ACTIVE_SESSION_KEY)
      return null
    }
    const exp = Date.parse(parsed.expiresAt)
    if (Number.isNaN(exp) || exp <= nowMs) {
      store.removeItem(ACTIVE_SESSION_KEY)
      return null
    }
    return {
      redeemNo: parsed.redeemNo,
      queryToken: parsed.queryToken,
      expiresAt: parsed.expiresAt,
    }
  } catch {
    try {
      store.removeItem(ACTIVE_SESSION_KEY)
    } catch {
      /* ignore */
    }
    return null
  }
}

export function clearActiveSession(storage?: KeyValueStorage | null): void {
  const store = getSessionStore(storage)
  if (!store) return
  try {
    store.removeItem(ACTIVE_SESSION_KEY)
  } catch {
    /* ignore */
  }
}

export function loadRecentHistory(storage?: KeyValueStorage | null): RecentHistoryRecord[] {
  const store = getLocalStore(storage)
  if (!store) return []
  try {
    const raw = store.getItem(RECENT_HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is RecentHistoryRecord =>
        Boolean(item && typeof item.redeemNo === 'string' && typeof item.cardMask === 'string'),
    )
  } catch {
    return []
  }
}

/**
 * Only persists masked card info & order status (never raw card code or query token).
 */
export function upsertRecentHistory(
  entry: RecentHistoryRecord,
  storage?: KeyValueStorage | null,
): RecentHistoryRecord[] {
  const store = getLocalStore(storage)
  const existing = loadRecentHistory(store).filter((item) => item.redeemNo !== entry.redeemNo)
  const next = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS)
  if (store) {
    try {
      store.setItem(RECENT_HISTORY_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }
  return next
}

export function clearRecentHistory(storage?: KeyValueStorage | null): void {
  const store = getLocalStore(storage)
  if (!store) return
  try {
    store.removeItem(RECENT_HISTORY_KEY)
  } catch {
    /* ignore */
  }
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `rdm-${crypto.randomUUID()}`
  }
  return `rdm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

export const SANDBOX_DEMO_SESSION_OBJECT = Object.freeze({
  user: Object.freeze({
    id: 'user-sandbox-demo01',
    email: 'demo@example.test',
  }),
  expires: '2027-01-26T00:00:00.000Z',
  accessToken: 'sandbox_demo_token_do_not_use_real_session',
})

export const SANDBOX_DEMO_SESSION_JSON = JSON.stringify(SANDBOX_DEMO_SESSION_OBJECT, null, 2)

export type ParsedSessionResult = { ok: true; email: string } | { ok: false; error: string }

function hasExactKeys(obj: Record<string, unknown>, expected: string[]): boolean {
  const keys = Object.keys(obj)
  if (keys.length !== expected.length) return false
  return expected.every((k) => Object.prototype.hasOwnProperty.call(obj, k))
}

export function isExactSandboxDemoSession(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false
  const rec = obj as Record<string, unknown>
  if (!hasExactKeys(rec, ['user', 'expires', 'accessToken'])) return false
  if (rec.expires !== SANDBOX_DEMO_SESSION_OBJECT.expires) return false
  if (rec.accessToken !== SANDBOX_DEMO_SESSION_OBJECT.accessToken) return false
  const user = rec.user
  if (!user || typeof user !== 'object' || Array.isArray(user)) return false
  const userRec = user as Record<string, unknown>
  if (!hasExactKeys(userRec, ['id', 'email'])) return false
  return (
    userRec.id === SANDBOX_DEMO_SESSION_OBJECT.user.id &&
    userRec.email === SANDBOX_DEMO_SESSION_OBJECT.user.email
  )
}

export function parseSessionInput(
  raw: string,
  options: { sandboxOnly: boolean; isEn?: boolean; nowMs?: number },
): ParsedSessionResult | null {
  const text = raw.trim()
  if (!text) return null
  const isEn = Boolean(options.isEn)
  if (new Blob([text]).size > 64 * 1024) {
    return {
      ok: false,
      error: isEn
        ? 'Session JSON exceeds 64 KiB limit.'
        : 'Session 内容超过 64 KiB 上限，请确认未粘贴多余内容。',
    }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return {
      ok: false,
      error: options.sandboxOnly
        ? isEn
          ? 'Sandbox mode only accepts the fixed test Session JSON from the test file or fetch button.'
          : '当前为本地沙箱，请粘贴测试 Session JSON，切勿粘贴真实账号凭据。'
        : isEn
          ? 'Invalid JSON format. Copy the entire {...} response.'
          : 'JSON 格式不正确，请按 Ctrl+A 全选复制整段 {...} 内容。',
    }
  }

  if (options.sandboxOnly) {
    if (!isExactSandboxDemoSession(parsed)) {
      return {
        ok: false,
        error: isEn
          ? 'Sandbox mode only allows the fixed test Session JSON — real credentials are blocked locally and not sent.'
          : '当前为本地沙箱，仅接受固定测试 Session（请从联调测试卡.txt 或上方入口复制）；其他内容已在本地拦截，不会发送给服务器。',
      }
    }
    return { ok: true, email: SANDBOX_DEMO_SESSION_OBJECT.user.email }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: isEn ? 'Invalid Session JSON object.' : '无效的 Session 对象。' }
  }
  const obj = parsed as { accessToken?: unknown; expires?: unknown; user?: { email?: unknown } }
  if (typeof obj.accessToken !== 'string' || !obj.accessToken.trim()) {
    return {
      ok: false,
      error: isEn
        ? 'Missing accessToken — sign in first and refresh.'
        : '未检测到登录凭据（accessToken），请先登录账号后刷新再复制。',
    }
  }
  const email = typeof obj.user?.email === 'string' ? obj.user.email.trim() : ''
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      error: isEn
        ? 'Could not detect a valid account email in JSON.'
        : '未识别到有效的目标邮箱，请确认复制了完整 JSON。',
    }
  }
  if (typeof obj.expires === 'string' && obj.expires.trim()) {
    const expiresMs = Date.parse(obj.expires)
    const now = options.nowMs ?? Date.now()
    if (!Number.isNaN(expiresMs) && expiresMs <= now) {
      return {
        ok: false,
        error: isEn
          ? 'This Session appears expired. Sign in again and refresh the Session page.'
          : '该 Session 已过期，请在浏览器重新登录后点击右上角「打开获取 Session」刷新获取。',
      }
    }
  }
  return { ok: true, email }
}
