'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/i18n/config'
import {
  ACTIVE_POLL_MS,
  activeRemainingMs,
  parseActiveAgentsRow,
  type ActiveAgentsSample,
} from '@/lib/agent-activity'
import { tx, type Copy } from '@/lib/career'
import styles from '@/app/[locale]/career.module.css'

const copy = {
  title: { tr: 'Ajan orkestrasyonu', en: 'AI orchestration' } satisfies Copy,
  active: {
    tr: (n: number) => `> ${n} aktif ajan`,
    en: (n: number) => `> ${n} active ${n === 1 ? 'agent' : 'agents'}`,
  },
}

/**
 * Live-only agent orchestration indicator.
 * Shows ONLY a verified fresh active agent count + terminal cursor from `public.active_agents`.
 * Polls `/api/active-agents` (`no-store`) every 20s, revalidates on tab visibility/online,
 * and hides itself automatically when `min(fresh_for_ms, 60000)` elapses or on offline/error/null.
 */
export function ActivityChart({
  locale,
  initialActiveAgents,
}: {
  locale: Locale
  initialActiveAgents: ActiveAgentsSample | null
}) {
  const [sample, setSample] = useState<ActiveAgentsSample | null>(initialActiveAgents)

  // Expiry timer: hides count and cursor automatically when min(fresh_for_ms, 60000) elapses.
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

    const refresh = async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        if (!cancelled) setSample(null)
        return
      }
      controller?.abort()
      const nextController = new AbortController()
      controller = nextController
      try {
        const res = await fetch('/api/active-agents', {
          cache: 'no-store',
          signal: nextController.signal,
          headers: { accept: 'application/json' },
        })
        if (!res.ok) {
          if (!cancelled) setSample(null)
          return
        }
        const data: unknown = await res.json()
        const valid = parseActiveAgentsRow(data, Date.now())
        if (!cancelled) setSample(valid)
      } catch (error) {
        if ((error as { name?: string } | null)?.name === 'AbortError') return
        if (!cancelled) setSample(null)
      }
    }

    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return
      setSample((current) => (current && activeRemainingMs(current, Date.now()) > 0 ? current : null))
      void refresh()
    }

    const onOnline = () => {
      void refresh()
    }

    const onOffline = () => {
      setSample(null)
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
      controller?.abort()
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  if (!sample) return null

  return (
    <section
      className={`${styles.section} ${styles.runs}`}
      aria-labelledby="orchestration-title"
      data-orchestration-live="true"
    >
      <h2 id="orchestration-title" className={styles.asideTitle}>
        {tx(locale, copy.title)}
      </h2>
      <p className={styles.term} data-active-agents={sample.active}>
        <span>{copy.active[locale](sample.active)}</span>
        <span
          className={
            sample.active > 0
              ? `${styles.cursor} ${styles.cursorLive}`
              : `${styles.cursor} ${styles.cursorDim}`
          }
          aria-hidden="true"
        />
      </p>
    </section>
  )
}
