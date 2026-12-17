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

/**
 * Live-only active agent row inside the compact AI usage block.
 * Polls `/api/active-agents` (`no-store`) every 20s, revalidates on tab visibility/online,
 * renders fresh `0` and positive counts inline without a separate heading,
 * and clears the count automatically when `min(fresh_for_ms, 60000)` elapses or on offline/error/null.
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

  // Expiry timer: clears the count automatically when min(fresh_for_ms, 60000) elapses.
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

  // 20s no-store polling + tab visibility / online / offline revalidation.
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

  return (
    <li className={styles.metricRow} data-metric="running" data-active-agents={sample?.active}>
      {sample && <span className={styles.metricValue}>{formatCount(sample.active, locale)}</span>}
      <span className={styles.metricLabel}>
        {label}{sample ? null : ` · ${missing}`}
        <span aria-hidden="true" className={styles.cursor} />
      </span>
    </li>
  )
}
