import Link from 'next/link'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { getLanguageLabel, getPostsByCategory, type Post } from '@/lib/writing'
import { WritingNewsletterLink } from '@/components/writing-newsletter-link'
import { Busy, Interior, LoadError, PageTitle } from '@/components/interior-frame'
import { formatDate } from '@/lib/format'
import { isLocale, localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import styles from '../interior.module.css'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).investing
  return pageMetadata(locale, '/investing', { title, description })
}

function Journal({ locale, posts }: { locale: Locale; posts: Post[] }) {
  return (
    <div className={styles.rows}>
      {posts.map((post) => {
        const languageLabel = getLanguageLabel(post, locale)
        return (
          <Link
            key={post.slug}
            href={localizePath(locale, `/writing/${post.slug}`)}
            className={styles.row}
          >
            <h3 lang={post.language} className={styles.rowTitle}>
              {post.title}
            </h3>
            {post.summary ? (
              <p lang={post.language} className={styles.rowSummary}>
                {post.summary}
              </p>
            ) : null}
            <div className={styles.rowMeta}>
              {languageLabel ? <span>{languageLabel}</span> : null}
              <time dateTime={post.date}>
                {formatDate(post.date, locale, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </time>
            </div>
          </Link>
        )
      })}
    </div>
  )
}

function Principles({ title, items }: { title: string; items: string[] }) {
  return (
    <aside className={styles.aside}>
      <h2>{title}</h2>
      <ol className={styles.principles}>
        {items.map((principle, index) => (
          <li key={principle}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>{principle}</span>
          </li>
        ))}
      </ol>
    </aside>
  )
}

async function InvestingBody({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).investing
  let posts: Post[] | null = null
  let failed = false
  try {
    posts = await getPostsByCategory('investment')
  } catch {
    failed = true
  }

  if (failed || !posts) {
    return (
      <>
        <div className={styles.split}>
          <div className={styles.mainCol}>
            <h2>{t.journal}</h2>
            <LoadError
              message={t.unavailable}
              retry={t.retry}
              href={localizePath(locale, '/investing')}
            />
          </div>
          <Principles title={t.principlesTitle} items={t.principles} />
        </div>
        <div className={styles.follow}>
          <WritingNewsletterLink locale={locale} />
        </div>
      </>
    )
  }

  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <>
      <div className={styles.split}>
        <div className={styles.mainCol}>
          <h2>{t.journal}</h2>
          {ordered.length > 0 ? (
            <Journal locale={locale} posts={ordered} />
          ) : (
            <p className={styles.empty}>{t.empty}</p>
          )}
        </div>
        <Principles title={t.principlesTitle} items={t.principles} />
      </div>
      <div className={styles.follow}>
        <WritingNewsletterLink locale={locale} />
      </div>
    </>
  )
}

export default async function InvestingPage({ params }: Props) {
  await connection()
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).investing

  return (
    <Interior template="investing">
      <header className={styles.header}>
        <PageTitle>{t.title}</PageTitle>
        <p className={styles.lede}>{t.intro}</p>
      </header>
      <Suspense fallback={<Busy>{t.loading}</Busy>}>
        <InvestingBody locale={locale} />
      </Suspense>
    </Interior>
  )
}
