import { localeTags, type Locale } from '@/i18n/config'
import type { ProjectEvidence } from '@/lib/projects'

function seconds(ms: number, locale: Locale) {
  return (ms / 1000).toLocaleString(localeTags[locale], {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

export function ProjectEvidenceBlock({
  evidence,
  locale,
}: {
  evidence: ProjectEvidence
  locale: Locale
}) {
  const { chart } = evidence
  const unit = chart.unit
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((share) => ({
    share,
    value: Math.round(chart.axisMax * share),
  }))
  const pct = (ms: number) => `${Math.min(100, (ms / 1000 / chart.axisMax) * 100)}%`
  const number = new Intl.NumberFormat(localeTags[locale])

  return (
    <section className="mb-12">
      <h2 className="type-label text-stone-500 dark:text-stone-400 mb-5">{evidence.title}</h2>

      <dl className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {evidence.kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-stone-200 dark:border-stone-800 p-4 flex flex-col"
          >
            <dt className="text-xs text-stone-600 dark:text-stone-400 order-1 mb-2">
              {kpi.label}
            </dt>
            <dd className="order-2 type-title text-3xl text-stone-900 dark:text-stone-100 tabular-nums mb-2">
              {kpi.value}
            </dd>
            <dd className="order-3 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              {kpi.note}
            </dd>
          </div>
        ))}
      </dl>

      <figure className="mt-10">
        <figcaption className="text-sm text-stone-900 dark:text-stone-100 mb-1">
          {chart.title}
        </figcaption>
        <p className="text-xs text-stone-600 dark:text-stone-400 mb-5">({unit})</p>

        <div className="space-y-6">
          {chart.groups.map((group) => (
            <div key={group.label}>
              <p className="text-xs text-stone-600 dark:text-stone-400 mb-3">{group.label}</p>
              <ul className="space-y-4">
                {group.rows.map((row) => (
                  <li key={row.label}>
                    <div className="flex items-baseline justify-between gap-4 mb-1.5 text-sm">
                      <span className="text-stone-900 dark:text-stone-100">{row.label}</span>
                      <span className="text-stone-900 dark:text-stone-100 tabular-nums">
                        {seconds(row.meanMs, locale)}
                      </span>
                    </div>
                    <div
                      role="img"
                      aria-label={`${group.label}, ${row.label}: ${chart.legend.mean} ${seconds(row.meanMs, locale)}, ${seconds(row.minMs, locale)} - ${seconds(row.maxMs, locale)} ${unit}`}
                      className="relative h-5 rounded-sm bg-stone-100 dark:bg-stone-900"
                    >
                      {ticks.slice(1, -1).map((tick) => (
                        <span
                          key={tick.share}
                          aria-hidden="true"
                          className="absolute inset-y-0 w-px bg-stone-300/70 dark:bg-stone-700/70"
                          style={{ left: `${tick.share * 100}%` }}
                        />
                      ))}
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 bottom-1.5 rounded-sm bg-stone-400 dark:bg-stone-600"
                        style={{ left: pct(row.minMs), width: `calc(${pct(row.maxMs)} - ${pct(row.minMs)})` }}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 bottom-0 w-1 -ml-0.5 rounded-sm bg-amber-700 dark:bg-amber-500"
                        style={{ left: pct(row.meanMs) }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 tabular-nums">
                      {seconds(row.minMs, locale)}–{seconds(row.maxMs, locale)} · {number.format(row.tokens)} {locale === 'tr' ? 'token' : 'tokens'}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="relative mt-4 h-4 text-xs text-stone-600 dark:text-stone-400 tabular-nums"
        >
          {ticks.map((tick) => (
            <span
              key={tick.share}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${tick.share * 100}%` }}
            >
              {tick.value}
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-stone-600 dark:text-stone-400">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-3.5 w-1 rounded-sm bg-amber-700 dark:bg-amber-500" />
            {chart.legend.mean}
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-5 rounded-sm bg-stone-400 dark:bg-stone-600" />
            {chart.legend.range}
          </span>
        </div>
      </figure>

      <p className="mt-6 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
        {evidence.scope}
      </p>
    </section>
  )
}
