import 'server-only'
import { unstable_cache } from 'next/cache'

/**
 * Read-only usage figures from the Hiroo metrics database (Neon, HTTP SQL).
 * Server only: the connection string never leaves this module, is not logged,
 * and is not part of any error message. Any failure means "no data".
 */

const REVALIDATE_SECONDS = 3600
const REQUEST_TIMEOUT_MS = 5000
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
  monthStart: string
  tokens: Record<ToolKey, number> | null
  snapshotMs: number | null
  running: number | null
  specialists: number | null
  weekRuns: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: { production: number; preview: number } | null
}

export type AgentStats = {
  monthStart: string
  tokens: { total: number; tools: { key: ToolKey; tokens: number }[] } | null
  running: number | null
  specialists: number | null
  weekRuns: number | null
  reviews: number | null
  mergedPrs: number | null
  deploys: { total: number; production: number; preview: number } | null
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

  const now = new Date()
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const monthStart = isoDay(new Date(Date.UTC(year, month, 1)))
  const weekdayFromMonday = (now.getUTCDay() + 6) % 7
  const weekStart = isoDay(new Date(Date.UTC(year, month, now.getUTCDate() - weekdayFromMonday)))

  const q = (sql: string, params: unknown[]) => query(conn, host, sql, params)
  const [tokenRows, snapshotRows, prRows, reviewRows, deployRows, runRows] = await Promise.all([
    q(
      'SELECT driver, SUM(total_tokens)::text AS tokens FROM daily_agg WHERE day >= $1::date GROUP BY driver',
      [monthStart],
    ),
    q(
      'SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents, specialist_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1',
      [],
    ),
    q('SELECT merged_prs FROM monthly_merged_prs WHERE month = $1::date', [monthStart]),
    q('SELECT reviews FROM monthly_reviews WHERE month = $1::date', [monthStart]),
    q(
      'SELECT environment, SUM(deploys)::text AS deploys FROM monthly_deploys WHERE month = $1::date GROUP BY environment',
      [monthStart],
    ),
    q('SELECT agent_runs FROM weekly_agent_runs WHERE week_start = $1::date', [weekStart]),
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
    running = RUNNING_AGENT_KEYS.reduce<number>((sum, key) => sum + (count(byKey[key]) ?? 0), 0)
  }
  const snapshotSeconds = count(snapshot?.ts)

  let deploys: Raw['deploys'] = null
  for (const row of deployRows) {
    const value = count(row.deploys)
    if (value === null) continue
    deploys ??= { production: 0, preview: 0 }
    if (row.environment === 'production') deploys.production += value
    else deploys.preview += value
  }

  return {
    monthStart,
    tokens,
    snapshotMs: snapshotSeconds === null ? null : snapshotSeconds * 1000,
    running,
    specialists: count(snapshot?.specialist_agents),
    weekRuns: count(runRows[0]?.agent_runs),
    reviews: count(reviewRows[0]?.reviews),
    mergedPrs: count(prRows[0]?.merged_prs),
    deploys,
  }
}

// A failed fetch throws, and unstable_cache does not store a thrown result,
// so an outage is retried on the next render instead of being cached for an hour.
const getRaw = unstable_cache(fetchRaw, ['hiroo-agent-stats-v1'], { revalidate: REVALIDATE_SECONDS })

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

  const total = raw.tokens ? TOOL_ORDER.reduce((sum, key) => sum + raw.tokens![key], 0) : 0
  const tokens =
    raw.tokens && total > 0
      ? {
          total,
          tools: TOOL_ORDER.map((key) => ({ key, tokens: raw.tokens![key] })).filter((tool) => tool.tokens > 0),
        }
      : null

  const snapshotFresh = raw.snapshotMs !== null && Date.now() - raw.snapshotMs <= SNAPSHOT_MAX_AGE_MS

  const stats: AgentStats = {
    monthStart: raw.monthStart,
    tokens,
    running: snapshotFresh ? raw.running : null,
    specialists: raw.specialists,
    weekRuns: raw.weekRuns,
    reviews: raw.reviews,
    mergedPrs: raw.mergedPrs,
    deploys: raw.deploys
      ? { ...raw.deploys, total: raw.deploys.production + raw.deploys.preview }
      : null,
  }

  const hasAny =
    stats.tokens || stats.running !== null || stats.specialists !== null || stats.weekRuns !== null ||
    stats.reviews !== null || stats.mergedPrs !== null || stats.deploys
  return hasAny ? stats : null
}
