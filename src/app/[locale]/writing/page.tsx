import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllPosts, getCategoryLabel, getLanguageLabel } from '@/lib/writing'
import { WritingNewsletterLink } from '@/components/writing-newsletter-link'
import { formatDate } from '@/lib/format'
import { isLocale, localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'

export const revalidate = 60

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).writing
  return pageMetadata(locale, '/writing', { title, description })
}

export default async function WritingPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).writing
  const posts = await getAllPosts()

  const postsByYear: Record<string, typeof posts> = {}
  posts.forEach((post) => {
    const year = new Date(post.date).getFullYear().toString()
    if (!postsByYear[year]) postsByYear[year] = []
    postsByYear[year].push(post)
  })

  return (
    <div>
      <h1 className="type-title text-3xl mb-2">{t.title}</h1>
      <p className="text-stone-500 dark:text-stone-400 mb-12">{t.description}</p>

      {Object.entries(postsByYear)
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([year, yearPosts]) => (
          <section key={year} className="mb-10">
            <h2 className="text-sm font-medium text-stone-500 dark:text-stone-400 mb-4">
              {year}
            </h2>
            <div className="space-y-4">
              {yearPosts.map((post) => {
                const languageLabel = getLanguageLabel(post, locale)

                return (
                  <Link
                    key={post.slug}
                    href={localizePath(locale, `/writing/${post.slug}`)}
                    className="group block"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 lang={post.language} className="text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-500 transition-colors">
                        {post.title}
                      </h3>
                      <div className="flex items-center gap-3 shrink-0">
                        {languageLabel ? (
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            {languageLabel}
                          </span>
                        ) : null}
                        {post.category ? (
                          <span className="text-xs text-stone-500 dark:text-stone-400">
                            {getCategoryLabel(post.category, locale)}
                          </span>
                        ) : null}
                        <span className="text-sm text-stone-500 dark:text-stone-400 tabular-nums">
                          {formatDate(post.date, locale, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    {post.summary ? (
                      <p lang={post.language} className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                        {post.summary}
                      </p>
                    ) : null}
                  </Link>
                )
              })}
            </div>
          </section>
        ))}

      {posts.length === 0 ? (
        <p className="text-stone-500 dark:text-stone-400">{t.empty}</p>
      ) : null}

      <WritingNewsletterLink locale={locale} />
    </div>
  )
}
