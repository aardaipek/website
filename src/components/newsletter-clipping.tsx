import type { Dictionary } from '@/i18n/dictionaries'
import { EditionCountdown } from '@/components/edition-countdown'

/** Substack publication that owns the subscriber list. */
const SUBSCRIBE_URL = 'https://bultenvedefter.substack.com/subscribe'

type Props = {
  t: Dictionary['newsletter']
  /** `corner`: pinned to the right edge on wide screens. `inline`: sits in the page flow. */
  variant: 'corner' | 'inline'
  className?: string
}

/**
 * A newspaper clipping that collects emails for the Substack newsletter.
 * Plain GET form: Substack receives `?email=` prefilled and the reader confirms there,
 * so the list stays on Substack and the page needs no client JavaScript.
 */
export function NewsletterClipping({ t, variant, className = '' }: Props) {
  const inputId = `newsletter-email-${variant}`
  // Position lives here, not in `className`: Tailwind orders `.relative` after `.fixed`, so mixing them breaks the pin.
  const placement =
    variant === 'corner'
      ? 'fixed right-8 top-28 w-64 z-10 rotate-[1.5deg] hover:rotate-0'
      : 'relative sm:-rotate-[0.6deg]'

  return (
    <aside
      aria-labelledby={`${inputId}-title`}
      className={`bg-[#f6f1e6] text-stone-800 dark:bg-stone-900 dark:text-stone-200 border border-dashed border-stone-400/70 dark:border-stone-600 px-5 pt-5 pb-4 shadow-[0_1px_0_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.25)] transition-transform duration-300 motion-reduce:transition-none ${placement} ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute -top-3 left-4 bg-stone-50 dark:bg-stone-950 px-1 text-stone-400 dark:text-stone-500 text-sm leading-none"
      >
        &#x2702;
      </span>

      <h2
        id={`${inputId}-title`}
        className="font-serif text-[1.75rem] leading-none border-t-2 border-double border-stone-800 dark:border-stone-300 pt-3 text-stone-900 dark:text-stone-100"
      >
        {t.title}
      </h2>
      <p className="text-[15px] leading-snug mt-3 text-stone-700 dark:text-stone-300 [text-wrap:pretty]">{t.body}</p>
      {t.countdown ? (
        <EditionCountdown
          template={t.countdown}
          className="font-mono text-xs leading-relaxed mt-2 text-stone-600 dark:text-stone-400"
        />
      ) : null}

      <form action={SUBSCRIBE_URL} method="get" target="_blank" className="mt-4">
        <label htmlFor={inputId} className="sr-only">
          {t.emailLabel}
        </label>
        <div className={variant === 'inline' ? 'flex flex-col sm:flex-row gap-2' : 'flex flex-col gap-2'}>
          <input
            id={inputId}
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t.placeholder}
            className="min-w-0 flex-1 bg-white/80 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm placeholder:text-stone-500 focus:outline-none focus:border-amber-700 dark:focus:border-amber-500"
          />
          <button
            type="submit"
            className="bg-stone-900 text-stone-50 dark:bg-stone-100 dark:text-stone-900 px-4 py-2 text-sm font-medium hover:bg-amber-700 dark:hover:bg-amber-500 transition-colors"
          >
            {t.submit}
          </button>
        </div>
      </form>

      <p className="font-mono text-xs text-stone-600 dark:text-stone-400 mt-3">{t.fine}</p>
    </aside>
  )
}
