import type { Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getNewsletterSubscription } from '@/lib/newsletter'

/** The one way from a post or a post list to the newsletter. */
export function WritingNewsletterLink({ locale }: { locale: Locale }) {
  const { title, languageNote } = getDictionary(locale).newsletter
  const { url, language } = getNewsletterSubscription(locale)

  return (
    <p className="mt-12 border-t border-stone-200 dark:border-stone-800 pt-6 text-sm text-stone-600 dark:text-stone-400">
      <a
        href={url}
        className="inline-block py-1 mr-2 underline underline-offset-2 decoration-stone-300 dark:decoration-stone-600 hover:text-stone-900 dark:hover:text-stone-100 hover:decoration-amber-700 dark:hover:decoration-amber-500 transition-colors"
      >
        {locale === 'tr' ? `${title}’e abone ol` : <>Subscribe to <span lang="tr">{title}</span></>}
      </a>
      {language !== locale ? <span className="inline-block py-1">{languageNote}</span> : null}
    </p>
  )
}
