// Public aggregates and snapshot running-agent contract. Pure parsing independent of DB and Next cache.
export const HOUR = 3_600_000
export const FRESH_FOR = 3 * HOUR
export const ACTIVE_MAX_FRESH_MS = FRESH_FOR
export const ACTIVE_MAX_COUNT = 1_000
export const ACTIVE_SCOPE = 'snapshot' as const
export const ACTIVE_POLL_MS = 60_000
export const RUNNING_AGENT_KEYS = ['claude', 'codex', 'antigravity'] as const

type Row = Record<string, unknown>

export type Activity =
  | { period: 'hour'; end: number; last: number | null; counts: number[] }
  | { period: 'day'; end: number; counts: (number | null)[] }

export type ActiveAgentsSample = {
  sampled_at: string
  active: number
  fresh_for_ms: number
  scope: typeof ACTIVE_SCOPE
}

function timestamp(value: unknown) {
  return typeof value === 'string' && /(Z|[+-]\d{2}(:?\d{2})?)$/.test(value) && /[T ]\d{2}:\d{2}/.test(value)
    ? Date.parse(value)
    : NaN
}

function isoTimestamp(value: unknown) {
  return typeof value === 'string' && /(Z|[+-]\d{2}(:?\d{2})?)$/.test(value) && /T\d{2}:\d{2}:\d{2}/.test(value)
    ? Date.parse(value)
    : NaN
}

function epochSecondsMs(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? Math.round(value * 1000) : NaN
  }
  if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
    const seconds = Number(value)
    return Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds * 1000) : NaN
  }
  return NaN
}

function validCount(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
}

function parseNonNegInt(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 0 ? value : null
  }
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    const n = Number(value)
    return Number.isSafeInteger(n) && n >= 0 ? n : null
  }
  return null
}

/**
 * Sums allow-listed agent process counts from a `snapshots.running_agents` JSON object or string.
 * Excludes `t3` because it is the host app process count, not an agent worker.
 */
export function parseRunningAgentsCount(value: unknown): number | null {
  let parsed: unknown = value
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      return null
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const byKey = parsed as Row
  let total = 0
  for (const key of RUNNING_AGENT_KEYS) {
    const n = parseNonNegInt(byKey[key])
    if (n === null) return null
    total += n
  }
  return total <= ACTIVE_MAX_COUNT ? total : null
}

/**
 * Validates one row from `snapshots` (`SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1`).
 * Requires a valid non-future timestamp within `FRESH_FOR` (3 hours) and valid allow-listed process counts (`0..1000`, fresh `0` is valid).
 */
export function parseSnapshotRunningRow(row: unknown, nowMs: number): ActiveAgentsSample | null {
  if (!row || typeof row !== 'object' || !Number.isFinite(nowMs)) return null
  const record = row as Row
  const sampledAtMs =
    record.ts !== undefined ? epochSecondsMs(record.ts) : timestamp(record.collected_at ?? record.sampled_at)
  if (!Number.isFinite(sampledAtMs) || sampledAtMs > nowMs) return null
  if (nowMs - sampledAtMs > ACTIVE_MAX_FRESH_MS) return null
  const active = parseRunningAgentsCount(record.running_agents)
  if (active === null) return null
  return {
    sampled_at: new Date(sampledAtMs).toISOString(),
    active,
    fresh_for_ms: ACTIVE_MAX_FRESH_MS,
    scope: ACTIVE_SCOPE,
  }
}

/**
 * Validates a serialized `/api/active-agents` response payload on the client.
 * Requires `scope === 'snapshot'`, valid ISO timestamp not in the future, positive bounded integer `fresh_for_ms`,
 * bounded integer `active` (0..1000, fresh 0 is valid), and elapsed time <= `min(fresh_for_ms, FRESH_FOR)`.
 */
export function parseActiveAgentsRow(row: unknown, nowMs: number): ActiveAgentsSample | null {
  if (!row || typeof row !== 'object' || !Number.isFinite(nowMs)) return null
  const record = row as Row
  if (record.scope !== ACTIVE_SCOPE) return null
  const sampledAtMs = isoTimestamp(record.sampled_at)
  if (!Number.isFinite(sampledAtMs) || sampledAtMs > nowMs) return null
  const rawFreshMs = parseNonNegInt(record.fresh_for_ms)
  if (rawFreshMs === null || rawFreshMs <= 0) return null
  const effectiveFreshMs = Math.min(rawFreshMs, ACTIVE_MAX_FRESH_MS)
  if (nowMs - sampledAtMs > effectiveFreshMs) return null
  const active = parseNonNegInt(record.active)
  if (active === null || active > ACTIVE_MAX_COUNT) return null
  return {
    sampled_at: new Date(sampledAtMs).toISOString(),
    active,
    fresh_for_ms: effectiveFreshMs,
    scope: ACTIVE_SCOPE,
  }
}

/** Milliseconds remaining before a snapshot sample expires and must clear its count. */
export function activeRemainingMs(sample: ActiveAgentsSample, nowMs: number): number {
  const sampledAtMs = isoTimestamp(sample.sampled_at)
  const ttl = Math.min(sample.fresh_for_ms, ACTIVE_MAX_FRESH_MS)
  if (!Number.isFinite(sampledAtMs) || !Number.isFinite(nowMs) || sampledAtMs > nowMs || ttl <= 0) {
    return 0
  }
  return Math.max(0, sampledAtMs + ttl - nowMs)
}

export function hourlyActivity(row: Row | undefined, now: number): Activity | null {
  if (!row) return null
  const end = timestamp(row.sampled_at)
  if (!Number.isFinite(end) || end > now || now - end > FRESH_FOR) return null
  let counts = row.counts
  if (typeof counts === 'string') {
    try {
      counts = JSON.parse(counts)
    } catch {
      return null
    }
  }
  if (!Array.isArray(counts) || counts.length !== 24 || !counts.every(validCount)) return null
  const total = counts.reduce((sum, n) => sum + n, 0)
  if (!validCount(total)) return null
  const last = row.last_start_at == null ? null : timestamp(row.last_start_at)
  // A positive window with no last start would be shown as "no launch". Reject it.
  if (last === null) {
    if (total > 0) return null
  } else {
    const index = Math.floor((last - end + 24 * HOUR) / HOUR)
    if (
      !Number.isFinite(last) ||
      last >= end ||
      last < end - 24 * HOUR ||
      !counts[index] ||
      counts.slice(index + 1).some(Boolean)
    ) {
      return null
    }
  }
  return { period: 'hour', end, last, counts }
}

/** Index of the busiest hour. All-zero windows have no peak to invent. */
export function peakIndex(counts: readonly number[]): number | null {
  if (!counts.some((n) => n > 0)) return null
  let peak = 0
  for (let index = 1; index < counts.length; index += 1) {
    if (counts[index] > counts[peak]) peak = index
  }
  return peak
}

export function dailyActivity(rows: Row[], now: number): Activity | null {
  // A missing day means unknown, not zero starts.
  const day = 24 * HOUR
  const end = Math.floor(now / day) * day
  const counts = Array<number | null>(7).fill(null)
  for (const row of rows) {
    if (typeof row.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.day)) continue
    const date = Date.parse(row.day)
    if (!Number.isFinite(date) || !new Date(date).toISOString().startsWith(row.day)) continue
    const i = Math.round(6 + (date - end) / day)
    const n = typeof row.n === 'string' && /^\d+$/.test(row.n) ? Number(row.n) : row.n
    if (i >= 0 && i <= 6 && validCount(n)) counts[i] = n
  }
  return counts.some((n) => n !== null) ? { period: 'day', counts, end } : null
}
