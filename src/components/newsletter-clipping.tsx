import Image from 'next/image'
import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { getNewsletterSubscription } from '@/lib/newsletter'

type Props = {
  locale: Locale
  t: Dictionary['newsletter']
  className?: string
  /** Stacked single-column rail layout used on the homepage right rail. */
  stacked?: boolean
}

export function NewsletterClipping({ locale, t, className = '', stacked = false }: Props) {
  const { url, language } = getNewsletterSubscription(locale)
  const languageNote = language !== locale ? t.languageNote : ''

  return (
    <aside
      aria-labelledby="newsletter-title"
      className={
        stacked
          ? `flex flex-col gap-4 ${className}`
          : `grid grid-cols-[72px_minmax(0,1fr)] items-start gap-4 sm:grid-cols-[96px_minmax(0,1fr)] xl:block ${className}`
      }
    >
      <Image
        src="/photos/uzaktan-calisma.jpg"
        alt=""
        width={1800}
        height={2400}
        sizes={
          stacked
            ? '(min-width: 1120px) 240px, (min-width: 700px) 224px, 260px'
            : '(min-width: 1536px) 256px, (min-width: 1280px) 224px, (min-width: 640px) 96px, 72px'
        }
        className={
          stacked
            ? 'block h-auto w-full max-w-[260px] rounded-md bg-stone-200 dark:bg-stone-800 min-[700px]:max-w-none'
            : 'block h-auto w-full rounded-md bg-stone-200 dark:bg-stone-800'
        }
      />
      <div className={stacked ? 'min-w-0' : 'min-w-0 xl:mt-4'}>
        <h2 id="newsletter-title" className="type-title text-2xl leading-tight xl:text-[1.75rem]">
          {t.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-stone-700 dark:text-stone-400 xl:text-[15px]">
          {t.body}
        </p>
        {languageNote && (
          <p id="newsletter-language" className="mt-1 text-sm text-stone-700 dark:text-stone-400">
            {languageNote}
          </p>
        )}
      </div>
      <form
        action={url}
        method="get"
        aria-describedby={languageNote ? 'newsletter-language' : undefined}
        className={
          stacked
            ? 'grid grid-cols-[minmax(0,1fr)_auto] gap-2 min-[700px]:grid-cols-1'
            : 'col-span-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2 xl:mt-4 xl:grid-cols-1'
        }
      >
        <label htmlFor="newsletter-email" className="sr-only">
          {t.emailLabel}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          placeholder={t.placeholder}
          className="min-h-11 min-w-0 rounded-md border border-stone-500 bg-white px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-600 dark:border-stone-500 dark:bg-stone-950 dark:text-stone-100 dark:placeholder:text-stone-400"
        />
        <button
          type="submit"
          className="min-h-11 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-semibold text-stone-50 transition-colors hover:bg-amber-800 motion-reduce:transition-none dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-amber-400"
        >
          {t.submit}
        </button>
      </form>
    </aside>
  )
}
