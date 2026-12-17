import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DatabaseSync } from 'node:sqlite'

const { activityFrom, previewAllowed, rowsFor } = await import(
  new URL('../scripts/metrics-preview.mjs', import.meta.url).href
)

function memoryDb() {
  const db = new DatabaseSync(':memory:')
  db.exec(`
    CREATE TABLE snapshots (collected_at TEXT PRIMARY KEY, running_agents TEXT);
    CREATE TABLE agent_runs (run_key TEXT PRIMARY KEY, source TEXT NOT NULL, started_at TEXT NOT NULL);
    CREATE TABLE daily_agg (
      day TEXT NOT NULL,
      driver TEXT NOT NULL,
      model TEXT NOT NULL,
      hiroo_role TEXT NOT NULL,
      turns INTEGER NOT NULL,
      unavailable_turns INTEGER NOT NULL,
      input_tokens INTEGER NOT NULL,
      cache_read_tokens INTEGER NOT NULL,
      cache_creation_tokens INTEGER NOT NULL,
      output_tokens INTEGER NOT NULL,
      reasoning_tokens INTEGER NOT NULL,
      total_tokens INTEGER NOT NULL
    );
  `)
  return db
}

test('activity uses the last reliable snapshot, not the current clock', () => {
  const now = Date.parse('2026-12-15T12:00:00.000Z')
  const collected = '2026-12-15T06:47:12.961Z'
  const db = memoryDb()
  db.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run(
    '2099-01-01T00:00:00.000Z',
    '{"claude":1}',
  )
  db.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run(
    collected,
    '{"claude":2,"codex":0,"antigravity":1}',
  )
  db.prepare('INSERT INTO agent_runs (run_key, source, started_at) VALUES (?, ?, ?)').run(
    'inside',
    't3',
    '2026-12-15T06:00:00.000Z',
  )
  db.prepare('INSERT INTO agent_runs (run_key, source, started_at) VALUES (?, ?, ?)').run(
    'after-sample',
    't3',
    '2026-12-15T11:00:00.000Z',
  )
  const row = activityFrom(db, now)
  assert.equal(row.sampled_at, collected)
  assert.notEqual(row.sampled_at, new Date(now).toISOString())
  assert.equal(row.counts.reduce((sum, n) => sum + n, 0), 1)
  assert.equal(row.last_start_at, '2026-12-15T06:00:00.000Z')
  db.close()
})

test('missing or only-future snapshots produce an empty activity response', () => {
  const now = Date.parse('2026-12-15T12:00:00.000Z')
  const empty = memoryDb()
  assert.equal(activityFrom(empty, now), null)
  empty.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run(
    '2099-01-01T00:00:00.000Z',
    '{}',
  )
  empty.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run('not-a-time', '{}')
  assert.equal(activityFrom(empty, now), null)
  const rows = rowsFor(empty, 'SELECT sampled_at FROM public.agent_activity_24h WHERE id=1', [])
  assert.deepEqual(rows, [])
  empty.close()
})

test('token window excludes days after the requested UTC day', () => {
  const db = memoryDb()
  const insert = db.prepare(
    'INSERT INTO daily_agg (day, driver, model, hiroo_role, turns, unavailable_turns, input_tokens, cache_read_tokens, cache_creation_tokens, output_tokens, reasoning_tokens, total_tokens) VALUES (?, ?, ?, ?, 1, 0, 0, 0, 0, 0, 0, ?)',
  )
  insert.run('2026-12-01', 'claudeCode', 'm', 'writer', 10)
  insert.run('2026-12-15', 'claudeCode', 'm', 'writer', 4)
  insert.run('2026-12-16', 'claudeCode', 'm', 'writer', 100)
  const rows = rowsFor(
    db,
    'SELECT driver, SUM(total_tokens)::text AS tokens FROM daily_agg WHERE day >= $1::date AND day <= $2::date GROUP BY driver',
    ['2026-11-16', '2026-12-15'],
  )
  assert.equal(rows.length, 1)
  assert.equal(rows[0].tokens, '14')
  db.close()
})

test('preview adapter stays loopback and refuses remote or credentialed URLs', () => {
  assert.equal(previewAllowed({ HIROO_METRICS_PREVIEW: '1' }), true)
  assert.equal(previewAllowed({ HIROO_METRICS_PREVIEW: '1', HIROO_METRICS_READ_URL: 'http://127.0.0.1:3210' }), true)
  assert.equal(previewAllowed({}), false)
  assert.equal(
    previewAllowed({
      HIROO_METRICS_PREVIEW: '1',
      HIROO_METRICS_READ_URL: 'postgres://user:secret@ep-example.neon.tech/neondb',
    }),
    false,
  )
  assert.equal(
    previewAllowed({ HIROO_METRICS_PREVIEW: '1', HIROO_METRICS_READ_URL: 'https://example.com/sql' }),
    false,
  )
})

test('snapshots.running_agents query returns latest parsed snapshot and rejects legacy active_agents tables', () => {
  const db = memoryDb()
  try {
    assert.throws(
      () => rowsFor(db, 'SELECT active_agents FROM public.agent_active_agents WHERE id = 1', []),
      /unsupported/,
    )
    assert.throws(
      () => rowsFor(db, 'SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1', []),
      /unsupported/,
    )
    assert.deepEqual(
      rowsFor(
        db,
        'SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1',
        [],
      ),
      [],
    )

    const older = '2026-12-16T10:00:00.000Z'
    const latest = '2026-12-16T11:00:00.000Z'
    db.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run(
      older,
      '{"claude":1,"codex":0,"antigravity":0,"t3":1}',
    )
    db.prepare('INSERT INTO snapshots (collected_at, running_agents) VALUES (?, ?)').run(
      latest,
      '{"claude":2,"codex":1,"antigravity":0,"t3":3}',
    )

    const rows = rowsFor(
      db,
      'SELECT EXTRACT(EPOCH FROM collected_at)::text AS ts, running_agents FROM snapshots ORDER BY collected_at DESC LIMIT 1',
      [],
    )
    assert.deepEqual(rows, [
      {
        ts: String(Date.parse(latest) / 1000),
        running_agents: { claude: 2, codex: 1, antigravity: 0, t3: 3 },
      },
    ])
  } finally {
    db.close()
  }
})
