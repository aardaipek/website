import assert from 'node:assert/strict'
import { test } from 'node:test'

const { hourlyActivity, dailyActivity, peakIndex, FRESH_FOR, HOUR } = await import(
  new URL('../src/lib/agent-activity.ts', import.meta.url).href
)

const end = '2026-12-14T18:36:09.949Z'
const endMs = Date.parse(end)

test('hourly sample must be a fresh 24-bin window', () => {
  const counts = Array.from({ length: 24 }, (_, index) => (index === 23 ? 2 : index === 0 ? 1 : 0))
  const row = { sampled_at: end, last_start_at: '2026-12-14T18:00:00.000Z', counts }
  const fresh = hourlyActivity(row, endMs + 60_000)
  assert.equal(fresh.period, 'hour')
  assert.equal(fresh.counts.length, 24)
  assert.equal(fresh.last, Date.parse('2026-12-14T18:00:00.000Z'))
  assert.notEqual(hourlyActivity(row, endMs + FRESH_FOR), null)
  assert.equal(hourlyActivity(row, endMs + FRESH_FOR + 1), null)
  assert.equal(hourlyActivity({ ...row, sampled_at: new Date(endMs + 10_000).toISOString() }, endMs), null)
  assert.equal(hourlyActivity({ ...row, counts: counts.slice(0, 23) }, endMs + 1000), null)
  assert.equal(hourlyActivity({ ...row, counts: counts.map(String) }, endMs + 1000), null)
  assert.equal(hourlyActivity({ ...row, counts: '{bad' }, endMs + 1000), null)
  const parsed = hourlyActivity({ ...row, counts: JSON.stringify(counts) }, endMs + 1000)
  assert.deepEqual(parsed.counts, counts)
})

test('last start must sit in its own bin and not before a later start', () => {
  const counts = Array(24).fill(0)
  counts[23] = 1
  const now = endMs + 1000
  assert.equal(
    hourlyActivity({ sampled_at: end, last_start_at: end, counts }, now),
    null,
  )
  assert.equal(
    hourlyActivity(
      { sampled_at: end, last_start_at: new Date(endMs - 24 * HOUR - 1).toISOString(), counts },
      now,
    ),
    null,
  )
  counts[10] = 3
  counts[23] = 1
  assert.equal(
    hourlyActivity(
      { sampled_at: end, last_start_at: new Date(endMs - 24 * HOUR + 10 * HOUR).toISOString(), counts },
      now,
    ),
    null,
  )
  const only = Array(24).fill(0)
  only[10] = 3
  const ok = hourlyActivity(
    { sampled_at: end, last_start_at: new Date(endMs - 24 * HOUR + 10 * HOUR + 5).toISOString(), counts: only },
    now,
  )
  assert.equal(ok.counts[10], 3)
  assert.equal(ok.last, endMs - 24 * HOUR + 10 * HOUR + 5)
})

test('a missing UTC day stays unknown', () => {
  const now = Date.parse('2026-12-15T15:00:00.000Z')
  const endDay = Date.parse('2026-12-15T00:00:00.000Z')
  const result = dailyActivity(
    [
      { day: '2026-12-15', n: '4' },
      { day: '2026-12-13', n: 0 },
      { day: '2026-12-09', n: 8 },
      { day: 'not-a-day', n: 1 },
      { day: '2026-02-31', n: 2 },
    ],
    now,
  )
  assert.equal(result.period, 'day')
  assert.equal(result.end, endDay)
  assert.equal(result.counts[6], 4)
  assert.equal(result.counts[4], 0)
  assert.equal(result.counts[5], null)
  assert.equal(result.counts[0], 8)
  assert.equal(dailyActivity([], now), null)
})

test('positive counts with no last start are an inconsistent window', () => {
  const now = endMs + 1000
  const counts = Array(24).fill(0)
  counts[4] = 2
  counts[20] = 1
  assert.equal(hourlyActivity({ sampled_at: end, last_start_at: null, counts }, now), null)
  assert.equal(hourlyActivity({ sampled_at: end, counts }, now), null)
  assert.equal(
    hourlyActivity({ sampled_at: end, last_start_at: null, counts: JSON.stringify(counts) }, now),
    null,
  )
  const zeros = Array(24).fill(0)
  const quiet = hourlyActivity({ sampled_at: end, last_start_at: null, counts: zeros }, now)
  assert.equal(quiet.period, 'hour')
  assert.equal(quiet.last, null)
  assert.equal(peakIndex(quiet.counts), null)
  assert.equal(peakIndex(counts), 4)
  const tied = Array(24).fill(0)
  tied[3] = 5
  tied[9] = 5
  assert.equal(peakIndex(tied), 3)
})

test('daily backup is seven UTC days, not twenty-four 60-minute bars', () => {
  const now = Date.parse('2026-12-15T23:59:00.000Z')
  const result = dailyActivity(
    [
      { day: '2026-12-15', n: '2' },
      { day: '2026-12-14', n: '0' },
      { day: '2026-12-15T18:00:00.000Z', n: '9' },
      { day: '2026-12-12T00:00:00Z', n: '4' },
    ],
    now,
  )
  assert.equal(result.counts.length, 7)
  assert.equal(result.end, Date.parse('2026-12-15T00:00:00.000Z'))
  assert.equal(result.counts[6], 2)
  assert.equal(result.counts[5], 0)
  assert.equal(result.counts.filter((n) => n === null).length, 5)
  assert.equal(peakIndex(Array(24).fill(0)), null)
})
