import type { Locale } from '@/i18n/config'
import { peakIndex, type Activity } from '@/lib/agent-activity'
import { tx, type Copy } from '@/lib/career'
import styles from '@/app/[locale]/career.module.css'

const zone = 'Europe/Istanbul'

function clock(ms: number, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(ms)
}

function stamp(ms: number, locale: Locale): string {
  const date = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(ms)
  return `${date}, ${clock(ms, locale)}`
}

function axis(ms: number, locale: Locale): string {
  const day = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: zone,
    day: '2-digit',
    month: '2-digit',
  }).format(ms)
  return `${day} · ${clock(ms, locale)}`
}

function zoned(ms: number, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: zone,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(ms)
}

function utcDay(ms: number, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
  }).format(ms)
}

const copy = {
  title: { tr: 'Ajan orkestrasyonu', en: 'AI orchestration' } satisfies Copy,
  starts: { tr: 'alt ajan başlatması', en: 'subagent starts' },
  last: { tr: 'Son başlatma', en: 'Last start' },
  none: { tr: 'Bu pencerede yok', en: 'None in this window' },
  peak: { tr: 'En yoğun saat', en: 'Peak hour' },
  peakCount: { tr: 'O saatte başlatılan', en: 'Starts in that hour' },
  how: { tr: 'Nasıl sayıldı?', en: 'How I counted' },
  howBody: {
    tr: 'T3 ve Claude Code kayıtları tekilleştirilir. Her sütun 60 dakikadır ve pencere saate yuvarlanmaz. Süreç sayımı Claude, Codex ve Antigravity’yi kapsar. Bu kayıtlar eşzamanlı çalışan ajan sayısı veya biten görev sayısı değildir.',
    en: 'T3 and Claude Code records are deduplicated. Each bar is 60 minutes, not rounded to the clock hour. The process count covers Claude, Codex and Antigravity. Neither figure is a count of concurrent agents or finished tasks.',
  },
  howDay: {
    tr: 'T3 ve Claude Code kayıtları tekilleştirilir. Her sütun bir UTC günüdür. Süreç sayımı Claude, Codex ve Antigravity’yi kapsar. Bu kayıtlar eşzamanlı çalışan ajan sayısı veya biten görev sayısı değildir.',
    en: 'T3 and Claude Code records are deduplicated. Each bar is one UTC day. The process count covers Claude, Codex and Antigravity. Neither figure is a count of concurrent agents or finished tasks.',
  },
  processes: {
    tr: (n: number, when: string) =>
      `${n} yapay zekâ aracı süreci ${when} açıktı. Kapsam: Claude, Codex ve Antigravity. Bu, aktif ajan sayısı değildir.`,
    en: (n: number, when: string) =>
      `${n} AI tool ${n === 1 ? 'process was' : 'processes were'} open at ${when}. Scope: Claude, Codex and Antigravity. That is not a count of active agents.`,
  },
  dailyCaption: {
    tr: 'Saatlik örnek yok veya 3 saatten eski. Aşağıdaki sütunlar UTC günleridir. Boş sütun sıfır değil, kayıtsız gündür.',
    en: 'No hourly sample, or it is older than 3 hours. Bars are UTC days. An empty bar is a missing day, not zero starts.',
  },
  missing: {
    tr: 'Saatlik ve günlük ajan kaydı şu an yok.',
    en: 'Hourly and daily agent records are unavailable.',
  },
  retry: { tr: 'Yeniden dene', en: 'Try again' },
  window: {
    tr: (end: string) => `${end} TSİ’de biten 24 saat`,
    en: (end: string) => `24 hours ending ${end} TRT`,
  },
}

export function ActivityChart({
  activity,
  locale,
  processes,
  retryHref,
}: {
  activity: Activity | null
  locale: Locale
  /** Fresh operating-system process total for the three tools. Null when the snapshot is missing or older than 3 hours. */
  processes: { count: number; at: number } | null
  retryHref: string
}) {
  return (
    <section className={`${styles.section} ${styles.runs}`} aria-labelledby="orchestration-title">
      <h2 id="orchestration-title" className={styles.asideTitle}>
        {tx(locale, copy.title)}
      </h2>
      {activity?.period === 'hour' ? (
        <Hourly activity={activity} locale={locale} processes={processes} />
      ) : (
        <>
          <ProcessNote locale={locale} processes={processes} />
          {activity?.period === 'day' ? (
            <Daily activity={activity} locale={locale} />
          ) : (
            <p className={styles.note}>
              {tx(locale, copy.missing)}{' '}
              <a className={styles.textlink} href={retryHref}>
                {tx(locale, copy.retry)}
              </a>
            </p>
          )}
        </>
      )}
    </section>
  )
}

function Hourly({
  activity,
  locale,
  processes,
}: {
  activity: Extract<Activity, { period: 'hour' }>
  locale: Locale
  processes: { count: number; at: number } | null
}) {
  const max = Math.max(...activity.counts, 1)
  const total = activity.counts.reduce((sum, n) => sum + n, 0)
  const peak = peakIndex(activity.counts)
  const start = activity.end - 24 * 3_600_000
  const peakStart = peak === null ? null : start + peak * 3_600_000
  const peakEnd = peakStart === null ? null : peakStart + 3_600_000

  return (
    <>
      <p className={styles.note}>{copy.window[locale](stamp(activity.end, locale))}</p>
      <b className={styles.number}>
        {new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US').format(total)}{' '}
        <span className={styles.unit}>{tx(locale, copy.starts)}</span>
      </b>
      <div className={styles.hours} aria-hidden="true">
        {activity.counts.map((count, index) => (
          <i
            key={index}
            className={count === 0 ? styles.empty : undefined}
            style={{ ['--h' as string]: `${(100 * count) / max}%` }}
          />
        ))}
      </div>
      <div className={styles.times} aria-hidden="true">
        <span>{axis(start, locale)}</span>
        <span>{axis(activity.end, locale)}</span>
      </div>
      <dl className={styles.totals}>
        <div>
          <dt>{tx(locale, copy.last)}</dt>
          <dd>{activity.last === null ? tx(locale, copy.none) : clock(activity.last, locale)}</dd>
        </div>
        {peakStart !== null && peakEnd !== null && peak !== null ? (
          <>
            <div>
              <dt>{tx(locale, copy.peak)}</dt>
              <dd>
                {clock(peakStart, locale)}–{clock(peakEnd, locale)}
              </dd>
            </div>
            <div>
              <dt>{tx(locale, copy.peakCount)}</dt>
              <dd>{activity.counts[peak]}</dd>
            </div>
          </>
        ) : null}
      </dl>
      <ProcessNote locale={locale} processes={processes} />
      <ol className={styles.srOnly}>
        {activity.counts.map((count, index) => (
          <li key={index}>
            {axis(start + index * 3_600_000, locale)}: {count}
          </li>
        ))}
      </ol>
      <details>
        <summary>{tx(locale, copy.how)}</summary>
        <p>{tx(locale, copy.howBody)}</p>
      </details>
    </>
  )
}

function Daily({
  activity,
  locale,
}: {
  activity: Extract<Activity, { period: 'day' }>
  locale: Locale
}) {
  const known = activity.counts.filter((n): n is number => n !== null)
  const max = Math.max(...known, 1)
  const day = 24 * 3_600_000
  const first = activity.end - 6 * day

  return (
    <>
      <p className={styles.note}>{tx(locale, copy.dailyCaption)}</p>
      <div className={`${styles.hours} ${styles.days}`} aria-hidden="true">
        {activity.counts.map((count, index) => (
          <i
            key={index}
            className={count === null ? styles.unknown : count === 0 ? styles.empty : undefined}
            style={count === null ? undefined : { ['--h' as string]: `${(100 * count) / max}%` }}
          />
        ))}
      </div>
      <div className={styles.times} aria-hidden="true">
        <span>{utcDay(first, locale)} UTC</span>
        <span>{utcDay(activity.end, locale)} UTC</span>
      </div>
      <dl className={styles.totals}>
        {activity.counts.map((count, index) => {
          const at = first + index * day
          return (
            <div key={index}>
              <dt>{utcDay(at, locale)} UTC</dt>
              <dd>{count === null ? (locale === 'tr' ? 'kayıt yok' : 'no record') : count}</dd>
            </div>
          )
        })}
      </dl>
      <details>
        <summary>{tx(locale, copy.how)}</summary>
        <p>{tx(locale, copy.howDay)}</p>
      </details>
    </>
  )
}

function ProcessNote({
  locale,
  processes,
}: {
  locale: Locale
  processes: { count: number; at: number } | null
}) {
  if (!processes) return null
  return <p className={styles.note}>{copy.processes[locale](processes.count, zoned(processes.at, locale))}</p>
}
