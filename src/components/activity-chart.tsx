'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import {
  ACTIVE_POLL_MS,
  activeRemainingMs,
  parseActiveAgentsRow,
  type ActiveAgentsSample,
} from '@/lib/agent-activity'
import { formatCount } from '@/lib/format-count'
import styles from '@/app/[locale]/career.module.css'

function formatSampleTime(sampledAt: string, locale: Locale): string | null {
  const ms = Date.parse(sampledAt)
  if (!Number.isFinite(ms)) return null
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(ms)
}

/**
 * Hourly snapshot running-agent row inside the compact AI usage block.
 * Reads `snapshots.running_agents` via `/api/active-agents` (`no-store`), revalidates on interval
 * and tab visibility/online, renders fresh `0` (dimmed static cursor) and positive counts (blinking
 * cursor, static under reduced motion) inline without a separate heading, and clears the count
 * automatically when the freshness window elapses or on offline/error/null.
 */
export function ActivityChart({
  locale,
  initialActiveAgents,
}: {
  locale: Locale
  initialActiveAgents: ActiveAgentsSample | null
}) {
  const [sample, setSample] = useState<ActiveAgentsSample | null>(initialActiveAgents)
  const label = getDictionary(locale).stats.running

  // Expiry timer: clears the count automatically when min(fresh_for_ms, FRESH_FOR) elapses.
  useEffect(() => {
    if (!sample) return
    const remaining = activeRemainingMs(sample, Date.now())
    if (remaining <= 0) {
      setSample(null)
      return
    }
    const timer = window.setTimeout(() => {
      setSample((current) => {
        if (!current) return null
        return activeRemainingMs(current, Date.now()) > 0 ? current : null
      })
    }, remaining + 50)
    return () => window.clearTimeout(timer)
  }, [sample])

  // Periodic no-store polling + tab visibility / online / offline revalidation.
  useEffect(() => {
    let cancelled = false
    let controller: AbortController | null = null

    const isOnline = () => typeof navigator === 'undefined' || navigator.onLine !== false

    const abortInFlight = () => {
      controller?.abort()
      controller = null
    }

    const refresh = async () => {
      abortInFlight()
      if (!isOnline()) {
        if (!cancelled) setSample(null)
        return
      }
      const nextController = new AbortController()
      controller = nextController
      const isCurrent = () =>
        !cancelled && controller === nextController && !nextController.signal.aborted

      try {
        const res = await fetch('/api/active-agents', {
          cache: 'no-store',
          signal: nextController.signal,
          headers: { accept: 'application/json' },
        })
        if (!isCurrent()) return
        if (!isOnline()) {
          setSample(null)
          return
        }
        if (!res.ok) {
          setSample(null)
          return
        }
        const data: unknown = await res.json()
        if (!isCurrent()) return
        if (!isOnline()) {
          setSample(null)
          return
        }
        const valid = parseActiveAgentsRow(data, Date.now())
        if (!isCurrent()) return
        setSample(valid)
      } catch (error) {
        if (!isCurrent()) return
        if ((error as { name?: string } | null)?.name === 'AbortError') return
        setSample(null)
      }
    }

    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return
      if (!isOnline()) {
        abortInFlight()
        if (!cancelled) setSample(null)
        return
      }
      setSample((current) => (current && activeRemainingMs(current, Date.now()) > 0 ? current : null))
      void refresh()
    }

    const onOnline = () => {
      void refresh()
    }

    const onOffline = () => {
      abortInFlight()
      if (!cancelled) setSample(null)
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refresh()
      }
    }, ACTIVE_POLL_MS)

    void refresh()

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      cancelled = true
      abortInFlight()
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  const missing = locale === 'tr' ? 'Ölçüm yok' : 'Unavailable'
  const isActive = sample !== null && sample.active > 0
  const sampledTime = sample ? formatSampleTime(sample.sampled_at, locale) : null
  const scopeNote =
    locale === 'tr'
      ? sampledTime
        ? `Saatlik kesit (Claude, Codex, Antigravity süreçleri) · Son ölçüm: ${sampledTime}`
        : 'Saatlik kesit (Claude, Codex, Antigravity süreçleri) · Güncel ölçüm yok'
      : sampledTime
        ? `Hourly snapshot (Claude, Codex, Antigravity processes) · Last sampled: ${sampledTime}`
        : 'Hourly snapshot (Claude, Codex, Antigravity processes) · No recent snapshot'

  return (
    <li
      className={styles.metricRow}
      data-metric="running"
      data-active-agents={sample?.active}
      title={scopeNote}
    >
      {sample && <span className={styles.metricValue}>{formatCount(sample.active, locale)}</span>}
      <span className={styles.metricLabel}>
        {label}{sample ? null : ` · ${missing}`}
        <span
          aria-hidden="true"
          data-cursor={isActive ? 'active' : 'idle'}
          className={isActive ? styles.cursor : `${styles.cursor} ${styles.cursorIdle}`}
        />
      </span>
    </li>
  )
}
