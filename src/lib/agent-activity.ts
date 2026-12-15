// Public aggregates only. Keep parsing independent of the database and Next's cache.
export const HOUR = 3_600_000
export const FRESH_FOR = 3 * HOUR
type Row = Record<string, unknown>
export type Activity =
  | { period: 'hour'; end: number; last: number | null; counts: number[] }
  | { period: 'day'; end: number; counts: (number | null)[] }

function timestamp(value: unknown) {
  return typeof value === 'string' && /(Z|[+-]\d{2}(:?\d{2})?)$/.test(value) && /[T ]\d{2}:\d{2}/.test(value)
    ? Date.parse(value)
    : NaN
}

function validCount(n: unknown): n is number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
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
    if (!Number.isFinite(last) || last >= end || last < end - 24 * HOUR ||
        !counts[index] || counts.slice(index + 1).some(Boolean)) return null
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
  return counts.some(n => n !== null) ? { period: 'day', counts, end } : null
}
