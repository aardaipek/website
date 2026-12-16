import { quoteBenchmark, tx } from '@/lib/career'
import type { Locale } from '@/i18n/config'
import styles from '@/app/[locale]/career.module.css'

/** Receipts quote check: 125 filled marks, 2 misses, method and sample. Home does not render this. */
export function QuoteVerification({ locale }: { locale: Locale }) {
  const marks = Array.from({ length: quoteBenchmark.total }, (_, index) => index >= quoteBenchmark.matched)
  return (
    <section className={styles.quoteBlock} aria-labelledby="quote-title">
      <div className={styles.kicker}>
        <span className={styles.mark}>{tx(locale, quoteBenchmark.kicker)}</span>
        <span>{tx(locale, quoteBenchmark.measured)}</span>
      </div>
      <h2 id="quote-title" className={styles.headline}>
        {tx(locale, quoteBenchmark.headline)}
      </h2>
      <p>{tx(locale, quoteBenchmark.lead)}</p>
      <div className={styles.measure}>
        <b className={styles.number}>
          {quoteBenchmark.matched} / {quoteBenchmark.total}
        </b>
        <div className={styles.ticks} aria-hidden="true">
          {marks.map((miss, index) => (
            <i key={index} className={miss ? styles.miss : undefined} />
          ))}
        </div>
        <div className={styles.legend}>
          <span>{tx(locale, quoteBenchmark.matches)}</span>
          <span>{tx(locale, quoteBenchmark.misses)}</span>
        </div>
      </div>
      <p className={styles.note}>{tx(locale, quoteBenchmark.sample)}</p>
      <details>
        <summary>{tx(locale, quoteBenchmark.methodTitle)}</summary>
        {quoteBenchmark.method.map((paragraph) => (
          <p key={paragraph.en}>{tx(locale, paragraph)}</p>
        ))}
      </details>
    </section>
  )
}
