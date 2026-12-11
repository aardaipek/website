import type { ProjectFigure } from '@/lib/projects'

/** One unit square. Filled and outlined cells keep the meaning without relying on colour. */
const cell = 'size-4 shrink-0 rounded-[3px]'
const filled = `${cell} bg-stone-700 dark:bg-stone-300`
const hollow = `${cell} border-2 border-amber-700 dark:border-amber-500`

function Cells({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, i) => (
    <span key={i} aria-hidden="true" className={className} />
  ))
}

function LegendItem({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className={swatch} />
      {label}
    </span>
  )
}

export function ProjectFigureBlock({ figure }: { figure: ProjectFigure }) {
  return (
    <section className="mb-12">
      <h2 className="type-label text-stone-500 dark:text-stone-400 mb-5">{figure.title}</h2>
      <figure>
        {figure.kind === 'inventory' ? (
          <ul className="space-y-5">
            {figure.rows.map((row) => {
              const total = row.counts.device + row.counts.ai
              return (
                <li key={row.label}>
                  <div className="flex items-baseline justify-between gap-4 mb-2 text-sm">
                    <span className="text-stone-900 dark:text-stone-100">{row.label}</span>
                    <span className="text-stone-600 dark:text-stone-400 tabular-nums">
                      {row.counts.device} + {row.counts.ai} = {total}
                    </span>
                  </div>
                  <div
                    role="img"
                    aria-label={`${row.label}: ${row.counts.device} ${figure.legend.device}, ${row.counts.ai} ${figure.legend.ai}`}
                    className="flex flex-wrap gap-1"
                  >
                    <Cells count={row.counts.device} className={filled} />
                    <Cells count={row.counts.ai} className={hollow} />
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <ul className="space-y-6">
            {figure.groups.map((group) => (
              <li key={group.label}>
                <p className="mb-2 text-sm text-stone-900 dark:text-stone-100">{group.label}</p>
                <ul className="space-y-2">
                  {group.runs.map((run) => (
                    <li
                      key={run.model}
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                    >
                      <span className="w-full sm:w-32 shrink-0 text-stone-600 dark:text-stone-400">
                        {run.model}
                      </span>
                      <div
                        role="img"
                        aria-label={`${run.model}: ${run.verified}/${run.produced} ${figure.legend.found}`}
                        className="flex flex-wrap gap-1 sm:min-w-[11.5rem]"
                      >
                        <Cells count={run.verified} className={filled} />
                        <Cells count={run.produced - run.verified} className={hollow} />
                      </div>
                      <span className="text-stone-900 dark:text-stone-100 tabular-nums">
                        {run.verified}/{run.produced}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-stone-600 dark:text-stone-400">
          {figure.kind === 'inventory' ? (
            <>
              <LegendItem swatch={filled} label={figure.legend.device} />
              <LegendItem swatch={hollow} label={figure.legend.ai} />
            </>
          ) : (
            <>
              <LegendItem swatch={filled} label={figure.legend.found} />
              <LegendItem swatch={hollow} label={figure.legend.missing} />
            </>
          )}
        </div>

        <figcaption className="mt-4 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {figure.caption}
        </figcaption>
      </figure>
    </section>
  )
}
