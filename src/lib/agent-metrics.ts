import 'server-only'
import {
  FRESH_FOR,
  hourlyActivity,
  dailyActivity,
  parseRunningAgentsCount,
  parseSnapshotRunningRow,
  type ActiveAgentsSample,
  type Activity,
} from './agent-activity'
import { unstable_cache } from 'next/cache'

/**
 * Read-only usage figures from the Hiroo metrics database (Neon, HTTP SQL).
 * Server only: the connection string never leaves this module, is not logged,
 * and is not part of any error message. Any failure means "no data".
 */

const REVALIDATE_SECONDS = 3600
const REQUEST_TIMEOUT_MS = 5000
const WINDOW_DAYS = 30

export type ToolKey = 'claude' | 'codex' | 'antigravity' | 'cursor'

const TOOL_BY_DRIVER: Record<string, ToolKey> = {
  claudeAgent: 'claude',
  claudeCode: 'claude',
  codex: 'codex',
  antigravity: 'antigravity',
  cursor: 'cursor',
}

const TOOL_ORDER: ToolKey[] = ['claude', 'codex', 'antigravity', 'cursor']

type Raw = {
  tokens: Record<ToolKey, number> | null
  snapshotMs: number | null
  running: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: number | null
}

/** Figures for the rolling window of the last 30 UTC days, ending on windowDay. */
export type AgentStats = {
  /** UTC day (YYYY-MM-DD) the 30-day window ends on. Inclusive. */
  windowDay: string
  sampledAt: number | null
  tokens: { total: number; tools: { key: ToolKey; tokens: number }[] } | null
  /** Hourly snapshot total of allow-listed agent processes (claude, codex, antigravity). */
  running: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: number | null
}

type Row = Record<string, unknown>

function sqlEndpoint(conn: string): { url: string; headers: Record<string, string> } {
  const parsed = new URL(conn)
  // An http(s) value is the local read-only stand-in. A Postgres URL stays on Neon's HTTP API.
  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    return {
      url: `${parsed.origin}${parsed.pathname.replace(/\/$/, '')}/sql`.replace(/\/sql\/sql$/, '/sql'),
      headers: { 'Content-Type': 'application/json' },
    }
  }
  return {
    url: `https://${parsed.hostname}/sql`,
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': conn },
  }
}

async function query(
  conn: string,
  sql: string,
  params: unknown[],
  options?: { noStore?: boolean },
): Promise<Row[]> {
  const endpoint = sqlEndpoint(conn)
  const res = await fetch(endpoint.url, {
    method: 'POST',
    headers: endpoint.headers,
    body: JSON.stringify({ query: sql, params }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    ...(options?.noStore ? { cache: 'no-store' as const } : {}),
  })
  if (!res.ok) throw new Error(`metrics http ${res.status}`)
  const json: unknown = await res.json()
  const rows = (json as { rows?: unknown } | null)?.rows
  if (!Array.isArray(rows)) throw new Error('metrics bad response')
  return rows as Row[]
}

function count(value: unknown): number | null {
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+(\.\d+)?$/.test(value))) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** Accept a real UTC day that is not after today. Invalid or future days are refused. */
function parseUtcDay(day: string): { year: number; month: number; date: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!match || day > isoDay(new Date())) throw new Error('metrics bad day')
  const year = Number(match[1])
  const month = Number(match[2])
  const date = Number(match[3])
  const utc = new Date(Date.UTC(year, month - 1, date))
  if (utc.toISOString().slice(0, 10) !== day) throw new Error('metrics bad day')
  return { year, month, date }
}

async function fetchRaw(day: string): Promise<Raw> {
  const conn = process.env.HIROO_METRICS_READ_URL
  if (!conn) throw new Error('metrics not configured')
  // Rolling window: the given UTC day and the 29 days before it. Rows after that day are excluded.
  const { year, month, date } = parseUtcDay(day)
  const windowStart = isoDay(new Date(Date.UTC(year, month - 1, date - (WINDOW_DAYS - 1))))

  const q = (sql: string, params: unknown[]) => query(conn, sql, params)
  const sum = (sql: string) => q(sql, [windowStart, day])
  const [tokenRows, snapshotRows, reviewRows, prRows, deployRows] = await Promise.all([
    sum('SELECT driver, SUM(total_tokens)::text AS tokens FROM daily_agg WHERE day >= $1::date AND day <= $2::date GROUP BY driver'),
    q('SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1', []),
    sum('SELECT SUM(reviews)::text AS n FROM daily_reviews WHERE day >= $1::date AND day <= $2::date'),
    sum('SELECT SUM(merged_prs)::text AS n FROM daily_merged_prs WHERE day >= $1::date AND day <= $2::date'),
    sum('SELECT SUM(deploys)::text AS n FROM daily_deploys WHERE day >= $1::date AND day <= $2::date'),
  ])

  let tokens: Record<ToolKey, number> | null = null
  for (const row of tokenRows) {
    const tool = TOOL_BY_DRIVER[String(row.driver)]
    const value = count(row.tokens)
    if (!tool || value === null) continue
    tokens ??= { claude: 0, codex: 0, antigravity: 0, cursor: 0 }
    tokens[tool] += value
  }

  const snapshot = snapshotRows[0]
  const snapshotSeconds = count(snapshot?.ts)
  const running = parseRunningAgentsCount(snapshot?.running_agents)

  return {
    tokens,
    snapshotMs: snapshotSeconds === null ? null : snapshotSeconds * 1000,
    running,
    reviews: count(reviewRows[0]?.n),
    mergedPrs: count(prRows[0]?.n),
    deploys: count(deployRows[0]?.n),
  }
}

// A failed fetch throws, and unstable_cache does not store a thrown result,
// so an outage is retried on the next render instead of being cached for an hour.
const getRaw = unstable_cache(fetchRaw, ['hiroo-agent-stats-v4'], { revalidate: REVALIDATE_SECONDS })

/** Returns null when the database is not configured, unreachable, or has nothing to show. */
export async function getAgentStats(): Promise<AgentStats | null> {
  if (!process.env.HIROO_METRICS_READ_URL) return null
  const day = isoDay(new Date())

  let raw: Raw
  try {
    raw = await getRaw(day)
  } catch {
    // Deliberately drop the error: its text could carry the endpoint.
    console.warn('[agent-stats] unavailable')
    return null
  }

  const tokenTotal = raw.tokens ? TOOL_ORDER.reduce((total, key) => total + raw.tokens![key], 0) : 0
  const tokens =
    raw.tokens && tokenTotal > 0
      ? {
          total: tokenTotal,
          tools: TOOL_ORDER.map((key) => ({ key, tokens: raw.tokens![key] })).filter((tool) => tool.tokens > 0),
        }
      : null

  const now = Date.now()
  const snapshotFresh = raw.snapshotMs !== null && raw.snapshotMs <= now && now - raw.snapshotMs <= FRESH_FOR

  const stats: AgentStats = {
    windowDay: day,
    tokens,
    sampledAt: raw.snapshotMs,
    running: snapshotFresh ? raw.running : null,
    reviews: raw.reviews,
    mergedPrs: raw.mergedPrs,
    deploys: raw.deploys,
  }

  const hasAny = [stats.tokens, stats.running, stats.reviews, stats.mergedPrs, stats.deploys].some(
    (value) => value !== null,
  )
  return hasAny ? stats : null
}

/**
 * Uncached latest hourly snapshot of running agent processes from `snapshots.running_agents`.
 * Returns null on missing config, query error, invalid/future/stale (> 3h) snapshot, or missing counts.
 */
export async function getActiveAgents(): Promise<ActiveAgentsSample | null> {
  const conn = process.env.HIROO_METRICS_READ_URL
  if (!conn) return null
  try {
    const rows = await query(
      conn,
      'SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1',
      [],
      { noStore: true },
    )
    return parseSnapshotRunningRow(rows[0], Date.now())
  } catch {
    return null
  }
}

const readActivity = unstable_cache(async (resolution: 'hour' | 'day', day: string) => {
  const conn = process.env.HIROO_METRICS_READ_URL
  if (!conn) throw new Error('metrics not configured')
  return resolution === 'hour'
    ? query(conn, 'SELECT sampled_at, last_start_at, counts FROM public.agent_activity_24h WHERE id=1', [])
    : query(conn, 'SELECT day::text AS day, agent_runs::text AS n FROM public.daily_agent_runs WHERE day BETWEEN $1::date - 6 AND $1::date ORDER BY day', [day])
}, ['hiroo-activity-v1'], { revalidate: 900 })

export async function getActivity(): Promise<Activity | null> {
  if (!process.env.HIROO_METRICS_READ_URL) return null
  const day = isoDay(new Date())
  try {
    const rows = await readActivity('hour', day)
    const result = hourlyActivity(rows[0], Date.now())
    if (result) return result
  } catch {
    // The hourly table or its read grant might not exist yet.
  }
  try {
    return dailyActivity(await readActivity('day', day), Date.now())
  } catch {
    return null
  }
}
