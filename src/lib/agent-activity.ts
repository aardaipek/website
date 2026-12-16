// Public aggregates and active-agent contract. Pure parsing independent of DB and Next cache.
export const HOUR = 3_600_000
export const FRESH_FOR = 3 * HOUR
export const ACTIVE_MAX_FRESH_MS = 60_000
export const ACTIVE_MAX_COUNT = 1_000
export const ACTIVE_SCOPE = 't3' as const
export const ACTIVE_POLL_MS = 20_000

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
 * Validates one row from `public.active_agents` (`SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1`).
 * Requires `scope === 't3'`, valid ISO timestamp not in the future, positive bounded integer `fresh_for_ms`,
 * bounded integer `active` (0..1000, fresh 0 is valid), and elapsed time <= `min(fresh_for_ms, 60000)`.
 * Never filled from operating-system process lists.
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

/** Milliseconds remaining before an active-agent sample expires and must hide itself. */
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
