import 'server-only'
import { unstable_cache } from 'next/cache'

/**
 * Read-only usage figures from the Hiroo metrics database (Neon, HTTP SQL).
 * Server only: the connection string never leaves this module, is not logged,
 * and is not part of any error message. Any failure means "no data".
 */

const REVALIDATE_SECONDS = 3600
const REQUEST_TIMEOUT_MS = 5000
const WINDOW_DAYS = 30
const SNAPSHOT_MAX_AGE_MS = 3 * 60 * 60 * 1000

export type ToolKey = 'claude' | 'codex' | 'antigravity' | 'cursor'

const TOOL_BY_DRIVER: Record<string, ToolKey> = {
  claudeAgent: 'claude',
  claudeCode: 'claude',
  codex: 'codex',
  antigravity: 'antigravity',
  cursor: 'cursor',
}

const RUNNING_AGENT_KEYS = ['claude', 'codex', 'antigravity'] as const

const TOOL_ORDER: ToolKey[] = ['claude', 'codex', 'antigravity', 'cursor']

type Raw = {
  tokens: Record<ToolKey, number> | null
  snapshotMs: number | null
  running: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: number | null
}

/** Figures for the rolling window of the last 30 UTC days, today included. */
export type AgentStats = {
  tokens: { total: number; tools: { key: ToolKey; tokens: number }[] } | null
  running: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: number | null
}

type Row = Record<string, unknown>

async function query(conn: string, host: string, sql: string, params: unknown[]): Promise<Row[]> {
  const res = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': conn },
    body: JSON.stringify({ query: sql, params }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`metrics http ${res.status}`)
  const json: unknown = await res.json()
  const rows = (json as { rows?: unknown } | null)?.rows
  if (!Array.isArray(rows)) throw new Error('metrics bad response')
  return rows as Row[]
}

function count(value: unknown): number | null {
  if (value === null || value === undefined) return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10)
}

async function fetchRaw(): Promise<Raw> {
  const conn = process.env.HIROO_METRICS_READ_URL
  if (!conn) throw new Error('metrics not configured')
  const host = new URL(conn).hostname

  // Rolling window: today (UTC) and the 29 days before it.
  const now = new Date()
  const windowStart = isoDay(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (WINDOW_DAYS - 1))),
  )

  const q = (sql: string, params: unknown[]) => query(conn, host, sql, params)
  const sum = (sql: string) => q(sql, [windowStart])
  const [tokenRows, snapshotRows, reviewRows, prRows, deployRows] = await Promise.all([
    sum('SELECT driver, SUM(total_tokens)::text AS tokens FROM daily_agg WHERE day >= $1::date GROUP BY driver'),
    q('SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1', []),
    sum('SELECT SUM(reviews)::text AS n FROM daily_reviews WHERE day >= $1::date'),
    sum('SELECT SUM(merged_prs)::text AS n FROM daily_merged_prs WHERE day >= $1::date'),
    sum('SELECT SUM(deploys)::text AS n FROM daily_deploys WHERE day >= $1::date'),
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
  let running: number | null = null
  const runningAgents = snapshot?.running_agents
  if (runningAgents && typeof runningAgents === 'object') {
    // Allow-list on purpose: `t3` is the T3 app's own process count, a host for the
    // claude/codex processes already counted separately, so it is not an agent.
    const byKey = runningAgents as Record<string, unknown>
    running = RUNNING_AGENT_KEYS.reduce<number>((total, key) => total + (count(byKey[key]) ?? 0), 0)
  }
  const snapshotSeconds = count(snapshot?.ts)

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
const getRaw = unstable_cache(fetchRaw, ['hiroo-agent-stats-v2'], { revalidate: REVALIDATE_SECONDS })

/** Returns null when the database is not configured, unreachable, or has nothing to show. */
export async function getAgentStats(): Promise<AgentStats | null> {
  if (!process.env.HIROO_METRICS_READ_URL) return null

  let raw: Raw
  try {
    raw = await getRaw()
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

  const snapshotFresh = raw.snapshotMs !== null && Date.now() - raw.snapshotMs <= SNAPSHOT_MAX_AGE_MS

  const stats: AgentStats = {
    tokens,
    running: snapshotFresh ? raw.running : null,
    reviews: raw.reviews,
    mergedPrs: raw.mergedPrs,
    deploys: raw.deploys,
  }

  const hasAny = Object.values(stats).some((value) => value !== null)
  return hasAny ? stats : null
}
