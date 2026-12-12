import Link from 'next/link'
import type { ReactNode } from 'react'
import { localeTags, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import type { AgentStats } from '@/lib/agent-metrics'

type CardProps = {
  label: string
  value: string
  note?: string
  /** Optional link to a case page. Nothing is linked while this is undefined. */
  href?: string
  className?: string
  children?: ReactNode
}

function StatCard({ label, value, note, href, className = '', children }: CardProps) {
  const body = (
    <>
      <dt className="text-sm leading-snug text-stone-700 dark:text-stone-300">{label}</dt>
      <dd className="order-first m-0">
        <span className="type-title block text-3xl leading-none tabular-nums text-stone-900 dark:text-stone-100 sm:text-4xl">
          {value}
        </span>
      </dd>
      {note && <dd className="m-0 text-xs leading-snug text-stone-600 dark:text-stone-400">{note}</dd>}
      {children}
    </>
  )
  const base = `flex min-w-0 flex-col gap-1.5 rounded-lg border border-stone-300 p-4 dark:border-stone-700 ${className}`

  return href ? (
    <Link
      href={href}
      className={`${base} transition-colors hover:border-stone-500 dark:hover:border-stone-500`}
    >
      {body}
    </Link>
  ) : (
    <div className={base}>{body}</div>
  )
}

type Props = {
  locale: Locale
  stats: AgentStats
  t: Dictionary['stats']
}

export function AgentStatsSection({ locale, stats, t }: Props) {
  const tag = localeTags[locale]
  const compact = new Intl.NumberFormat(tag, { notation: 'compact', maximumFractionDigits: 1 })
  const plain = new Intl.NumberFormat(tag)
  const month = new Intl.DateTimeFormat(tag, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${stats.monthStart}T00:00:00Z`),
  )

  const cards: CardProps[] = []
  if (stats.running !== null) cards.push({ label: t.running, value: plain.format(stats.running) })
  if (stats.weekRuns !== null) cards.push({ label: t.weekRuns, value: plain.format(stats.weekRuns) })
  if (stats.specialists !== null) cards.push({ label: t.specialists, value: plain.format(stats.specialists) })
  if (stats.reviews !== null) cards.push({ label: t.reviews, value: plain.format(stats.reviews) })
  if (stats.mergedPrs !== null) cards.push({ label: t.mergedPrs, value: plain.format(stats.mergedPrs) })
  if (stats.deploys) {
    cards.push({
      label: t.deploys,
      value: plain.format(stats.deploys.total),
      note: t.deploysNote
        .replace('{production}', plain.format(stats.deploys.production))
        .replace('{preview}', plain.format(stats.deploys.preview)),
    })
  }

  return (
    <section className="mb-16" aria-labelledby="home-stats">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <h2 id="home-stats" className="type-title text-3xl">
          {t.title}
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">{t.period.replace('{month}', month)}</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {stats.tokens && (
          <StatCard
            label={t.tokens}
            value={compact.format(stats.tokens.total)}
            className="col-span-2 sm:col-span-3"
          >
            <dd className="m-0 mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm tabular-nums text-stone-700 dark:text-stone-300">
              {stats.tokens.tools.map((tool) => (
                <span key={tool.key}>
                  <span className="text-stone-600 dark:text-stone-400">{t.tools[tool.key]}</span>{' '}
                  {compact.format(tool.tokens)}
                </span>
              ))}
            </dd>
          </StatCard>
        )}
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </dl>
    </section>
  )
}
