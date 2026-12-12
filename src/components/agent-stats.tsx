import type { ReactNode } from 'react'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { AgentStats } from '@/lib/agent-metrics'
import { formatCount } from '@/lib/format-count'
import { TokenBreakdown } from './token-breakdown'

type Item = {
  key: string
  node: ReactNode
  /** Optional link to a case page. Nothing is linked while this is undefined. */
  href?: string
}

type Props = {
  locale: Locale
  stats: AgentStats
  t: Dictionary['stats']
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <>
      <span className="font-semibold tabular-nums text-stone-900 dark:text-stone-100">{value}</span>
      <span>{label}</span>
    </>
  )
}

/** One-line usage strip for the top of the home page. Renders nothing when there is nothing to show. */
export function AgentStatsStrip({ locale, stats, t }: Props) {
  const items: Item[] = []

  if (stats.tokens) {
    items.push({
      key: 'tokens',
      node: (
        <TokenBreakdown
          label={t.tokens}
          rows={stats.tokens.tools.map((tool) => ({
            name: t.tools[tool.key],
            value: formatCount(tool.tokens, locale),
          }))}
        >
          <Figure value={formatCount(stats.tokens.total, locale)} label={t.tokens} />
        </TokenBreakdown>
      ),
    })
  }
  if (stats.running !== null) {
    items.push({ key: 'running', node: <Figure value={formatCount(stats.running, locale)} label={t.running} /> })
  }
  if (stats.reviews !== null) {
    items.push({ key: 'reviews', node: <Figure value={formatCount(stats.reviews, locale)} label={t.reviews} /> })
  }
  if (stats.mergedPrs !== null) {
    items.push({ key: 'prs', node: <Figure value={formatCount(stats.mergedPrs, locale)} label={t.mergedPrs} /> })
  }
  if (stats.deploys !== null) {
    items.push({ key: 'deploys', node: <Figure value={formatCount(stats.deploys, locale)} label={t.deploys} /> })
  }
  if (items.length === 0) return null

  return (
    <aside
      aria-label={t.title}
      className="mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1.5 rounded-md border border-stone-300 px-3 py-2 text-xs text-stone-700 dark:border-stone-700 dark:text-stone-300"
    >
      <span className="type-label text-stone-600 dark:text-stone-400">{t.period}</span>
      {items.map((item) => (
        <span key={item.key} className="inline-flex items-baseline gap-1.5">
          {item.node}
        </span>
      ))}
    </aside>
  )
}
