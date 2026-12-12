import type { ReactNode } from 'react'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { AgentStats } from '@/lib/agent-metrics'
import { formatCount } from '@/lib/format-count'
import { TokenBreakdown } from './token-breakdown'

type Variant = 'strip' | 'rail'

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
  className?: string
}

function Figure({ value, label, variant }: { value: string; label: string; variant: Variant }) {
  return (
    <>
      <span
        className={
          variant === 'rail'
            ? 'type-title text-xl tabular-nums text-stone-900 dark:text-stone-100'
            : 'font-semibold tabular-nums text-stone-900 dark:text-stone-100'
        }
      >
        {value}
      </span>
      <span>{label}</span>
    </>
  )
}

function buildItems({ locale, stats, t }: Omit<Props, 'className'>, variant: Variant): Item[] {
  const figure = (value: number, label: string) => (
    <Figure value={formatCount(value, locale)} label={label} variant={variant} />
  )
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
          {figure(stats.tokens.total, t.tokens)}
        </TokenBreakdown>
      ),
    })
  }
  if (stats.running !== null) items.push({ key: 'running', node: figure(stats.running, t.running) })
  if (stats.reviews !== null) items.push({ key: 'reviews', node: figure(stats.reviews, t.reviews) })
  if (stats.mergedPrs !== null) items.push({ key: 'prs', node: figure(stats.mergedPrs, t.mergedPrs) })
  if (stats.deploys !== null) items.push({ key: 'deploys', node: figure(stats.deploys, t.deploys) })
  return items
}

/**
 * One-line strip for narrow screens, above the greeting. The page hides it from xl up
 * (`xl:hidden` through className), where the rail takes over; display:none also keeps it
 * out of the accessibility tree, so screen readers do not read the numbers twice.
 */
export function AgentStatsStrip({ className = '', ...props }: Props) {
  const items = buildItems(props, 'strip')
  if (items.length === 0) return null

  return (
    <aside
      aria-label={props.t.title}
      className={`mb-6 flex flex-wrap items-baseline gap-x-5 gap-y-1.5 rounded-md border border-stone-300 px-3 py-2 text-xs text-stone-700 dark:border-stone-700 dark:text-stone-300 ${className}`}
    >
      <span className="type-label text-stone-600 dark:text-stone-400">{props.t.period}</span>
      {items.map((item) => (
        <span key={item.key} className="inline-flex items-baseline gap-1.5">
          {item.node}
        </span>
      ))}
    </aside>
  )
}

/** Vertical list for the left edge on wide screens. The page shows it from xl up only. */
export function AgentStatsRail({ className = '', ...props }: Props) {
  const items = buildItems(props, 'rail')
  if (items.length === 0) return null

  return (
    <section aria-labelledby="stats-rail-title" className={className}>
      <h2 id="stats-rail-title" className="type-title text-xl leading-tight">
        {props.t.title}
      </h2>
      <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">{props.t.period}</p>
      <ul className="mt-4 space-y-2.5 text-sm text-stone-700 dark:text-stone-300">
        {items.map((item) => (
          <li key={item.key} className="flex items-baseline gap-2">
            {item.node}
          </li>
        ))}
      </ul>
    </section>
  )
}
