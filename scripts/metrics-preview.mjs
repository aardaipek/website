/**
 * Local stand-in for the Neon HTTP SQL endpoint.
 * Reads anonymous totals from the metrics SQLite file. It does not return
 * raw turns, run keys, or connection strings, and the Next app never imports it.
 * Loopback and local tests only: it refuses a remote database URL and does not
 * open production credentials.
 *
 *   HIROO_METRICS_PREVIEW=1 node scripts/metrics-preview.mjs
 *   HIROO_METRICS_PREVIEW=1 HIROO_ACTIVE_PREVIEW=1 node scripts/metrics-preview.mjs
 *   HIROO_METRICS_READ_URL=http://127.0.0.1:<port> npm run dev
 */
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const HOUR = 3_600_000
const DEFAULT_ACTIVE_MODULE = path.resolve(
  import.meta.dirname,
  '../../../studio/tools/agent-metrics/lib/active.mjs',
)

export function isLoopbackHttp(value) {
  try {
    const url = new URL(value)
    const loopback = url.hostname === '127.0.0.1' || url.hostname === 'localhost'
    return (url.protocol === 'http:' || url.protocol === 'https:') && loopback && !url.username && !url.password
  } catch {
    return false
  }
}

/** True only for an explicit local preview. A remote or credentialed URL is refused. */
export function previewAllowed(env = process.env) {
  if (env.HIROO_METRICS_PREVIEW !== '1') return false
  const configured = env.HIROO_METRICS_READ_URL || ''
  return configured === '' || isLoopbackHttp(configured)
}

/** Live T3 active-agent preview requires BOTH loopback opt-in flags. */
export function activePreviewAllowed(env = process.env) {
  return previewAllowed(env) && env.HIROO_ACTIVE_PREVIEW === '1'
}

/** Matches root `studio/tools/agent-metrics/lib/config.mjs` (`t3Db`). */
export function defaultT3DbPath(env = process.env) {
  const home = env.HOME || os.homedir()
  return env.HIROO_T3_DB || path.join(home, '.t3/userdata/statev2.sqlite')
}

function parsedInstant(value) {
  if (typeof value !== 'string' || !/(Z|[+-]\d{2}(:?\d{2})?)$/.test(value) || !/[T ]\d{2}:\d{2}/.test(value)) {
    return null
  }
  const at = Date.parse(value)
  return Number.isFinite(at) ? at : null
}

/** Latest snapshot time that is parseable and not in the future. */
export function reliableCollectedAt(db, nowMs) {
  const rows = db.prepare('SELECT collected_at FROM snapshots ORDER BY collected_at DESC').all()
  for (const row of rows) {
    const at = parsedInstant(row.collected_at)
    if (at !== null && at <= nowMs) return at
  }
  return null
}

/**
 * 24-hour buckets ending at the last reliable snapshot.
 * `nowMs` only rejects a future snapshot; it is never reported as the sample time.
 * Returns null when no reliable snapshot exists.
 */
export function activityFrom(db, nowMs) {
  const end = reliableCollectedAt(db, nowMs)
  if (end === null) return null
  const start = end - 24 * HOUR
  const counts = Array(24).fill(0)
  let last = null
  for (const row of db.prepare('SELECT started_at FROM agent_runs').all()) {
    const at = parsedInstant(row.started_at)
    if (at === null || at < start || at >= end) continue
    counts[Math.floor((at - start) / HOUR)] += 1
    if (last === null || at > last) last = at
  }
  return {
    sampled_at: new Date(end).toISOString(),
    last_start_at: last === null ? null : new Date(last).toISOString(),
    counts,
  }
}

function endParam(params) {
  return typeof params[1] === 'string' && params[1] ? params[1] : params[0]
}

export function rowsFor(db, sql, params, options = {}) {
  const text = sql.replace(/\s+/g, ' ').trim()
  if (text.startsWith('SELECT driver, SUM(total_tokens)')) {
    return db
      .prepare(
        'SELECT driver, CAST(SUM(total_tokens) AS TEXT) AS tokens FROM daily_agg WHERE day >= ? AND day <= ? GROUP BY driver',
      )
      .all(params[0], endParam(params))
  }
  if (text.startsWith('SELECT EXTRACT(EPOCH FROM collected_at)')) {
    const row = db.prepare('SELECT collected_at, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1').get()
    if (!row) return []
    let running = null
    if (typeof row.running_agents === 'string') {
      try {
        running = JSON.parse(row.running_agents)
      } catch {
        running = null
      }
    } else if (row.running_agents && typeof row.running_agents === 'object') {
      running = row.running_agents
    }
    const at = parsedInstant(row.collected_at)
    if (at === null) return []
    return [{ ts: String(at / 1000), running_agents: running }]
  }
  if (text.startsWith('SELECT SUM(reviews)')) {
    const row = db
      .prepare('SELECT CAST(SUM(reviews) AS TEXT) AS n FROM daily_reviews WHERE day >= ? AND day <= ?')
      .get(params[0], endParam(params))
    return [row]
  }
  if (text.startsWith('SELECT SUM(merged_prs)')) {
    const row = db
      .prepare('SELECT CAST(SUM(merged_prs) AS TEXT) AS n FROM daily_merged_prs WHERE day >= ? AND day <= ?')
      .get(params[0], endParam(params))
    return [row]
  }
  if (text.startsWith('SELECT SUM(deploys)')) {
    const row = db
      .prepare('SELECT CAST(SUM(deploys) AS TEXT) AS n FROM daily_deploys WHERE day >= ? AND day <= ?')
      .get(params[0], endParam(params))
    return [row]
  }
  if (text.includes('FROM public.active_agents')) {
    if (typeof options.readPublicActive === 'function') {
      const pub = options.readPublicActive()
      if (!pub || pub.sampled_at == null || pub.active == null) return []
      return [pub]
    }
    return []
  }
  if (text.includes('public.agent_activity_24h')) {
    const row = activityFrom(db, Date.now())
    return row ? [row] : []
  }
  if (text.includes('public.daily_agent_runs')) {
    return db
      .prepare(
        "SELECT day, CAST(agent_runs AS TEXT) AS n FROM daily_agent_runs WHERE day BETWEEN date(?, '-6 days') AND ? ORDER BY day",
      )
      .all(params[0], params[0])
  }
  throw new Error('unsupported')
}

async function createActiveReader(env = process.env) {
  if (!activePreviewAllowed(env)) return null
  const modulePath = env.HIROO_ACTIVE_MODULE || DEFAULT_ACTIVE_MODULE
  const t3Db = defaultT3DbPath(env)
  // Dynamic external import keeps studio collector modules out of the Next.js bundle.
  const activeMod = await import(pathToFileURL(modulePath).href)
  if (typeof activeMod.sampleActiveAgents !== 'function' || typeof activeMod.publicActive !== 'function') {
    return null
  }
  return () => {
    const sample = activeMod.sampleActiveAgents(t3Db, new Date().toISOString())
    return activeMod.publicActive(sample)
  }
}

async function main() {
  if (!previewAllowed()) {
    console.error('metrics-preview is a loopback adapter for local tests. It refuses production credentials and remote databases.')
    process.exit(1)
  }
  const file = process.env.HIROO_METRICS_DB || path.join(os.homedir(), '.hiroo/metrics.sqlite')
  const db = new DatabaseSync(file, { readOnly: true })
  const readPublicActive = await createActiveReader(process.env)
  const port = Number(process.env.HIROO_METRICS_PORT || 0)

  const server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || !req.url?.endsWith('/sql')) {
      res.writeHead(404)
      res.end()
      return
    }
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    try {
      const body = JSON.parse(Buffer.concat(chunks).toString() || '{}')
      const rows = rowsFor(
        db,
        String(body.query || ''),
        Array.isArray(body.params) ? body.params : [],
        { readPublicActive },
      )
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ rows }))
    } catch {
      res.writeHead(400, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ message: 'unsupported' }))
    }
  })
  server.listen(Number.isFinite(port) && port >= 0 ? port : 0, '127.0.0.1', () => {
    const address = server.address()
    const boundPort = typeof address === 'object' && address ? address.port : 0
    console.log(`PREVIEW_METRICS_URL=http://127.0.0.1:${boundPort}`)
  })
}

const entry = process.argv[1] ? pathToFileURL(process.argv[1]).href : ''
if (import.meta.url === entry) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  })
}
