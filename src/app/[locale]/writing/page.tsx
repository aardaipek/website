import Link from 'next/link'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { getAllPosts, getCategoryLabel, getLanguageLabel, type Post } from '@/lib/writing'
import { WritingNewsletterLink } from '@/components/writing-newsletter-link'
import { Busy, IndexGroup, Interior, LoadError, PageTitle } from '@/components/interior-frame'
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
  const { title, description } = getDictionary(locale).writing
  return pageMetadata(locale, '/writing', { title, description })
}

function yearOf(date: string) {
  const time = new Date(date)
  return Number.isNaN(time.getTime()) ? date : String(time.getFullYear())
}

function WritingRows({ locale, posts }: { locale: Locale; posts: Post[] }) {
  const groups = new Map<string, Post[]>()
  for (const post of [...posts].sort((a, b) => b.date.localeCompare(a.date))) {
    const year = yearOf(post.date)
    const list = groups.get(year) ?? []
    list.push(post)
    groups.set(year, list)
  }

  return (
    <>
      {[...groups.entries()].map(([year, yearPosts]) => (
        <IndexGroup key={year} label={year}>
          {yearPosts.map((post) => {
            const languageLabel = getLanguageLabel(post, locale)
            return (
              <Link
                key={post.slug}
                href={localizePath(locale, `/writing/${post.slug}`)}
                className={styles.row}
              >
                <h3 lang={post.language} className={styles.rowTitle}>
                  <bdi>{post.title}</bdi>
                </h3>
                {post.summary ? (
                  <p lang={post.language} className={styles.rowSummary}>
                    <bdi>{post.summary}</bdi>
                  </p>
                ) : null}
                <div className={styles.rowMeta}>
                  {post.category ? <span>{getCategoryLabel(post.category, locale)}</span> : null}
                  {languageLabel ? <span>{languageLabel}</span> : null}
                  <time dateTime={post.date}>
                    {formatDate(post.date, locale, { month: 'short', day: 'numeric' })}
                  </time>
                </div>
              </Link>
            )
          })}
        </IndexGroup>
      ))}
    </>
  )
}

async function WritingIndex({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).writing
  try {
    const posts = await getAllPosts()
    return (
      <>
        {posts.length === 0 ? <p className={styles.empty}>{t.empty}</p> : <WritingRows locale={locale} posts={posts} />}
        <div className={styles.follow}>
          <WritingNewsletterLink locale={locale} />
        </div>
      </>
    )
  } catch {
    return (
      <>
        <LoadError
          message={t.unavailable}
          retry={t.retry}
          href={localizePath(locale, '/writing')}
        />
        <div className={styles.follow}>
          <WritingNewsletterLink locale={locale} />
        </div>
      </>
    )
  }
}

export default async function WritingPage({ params }: Props) {
  await connection()
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).writing

  return (
    <Interior template="writing">
      <header className={styles.header}>
        <PageTitle>{t.title}</PageTitle>
        <p className={styles.lede}>{t.description}</p>
      </header>
      <Suspense fallback={<Busy>{t.loading}</Busy>}>
        <WritingIndex locale={locale} />
      </Suspense>
    </Interior>
  )
}
