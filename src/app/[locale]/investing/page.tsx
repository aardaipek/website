import Link from 'next/link'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { AppLaunchCard } from '@/components/app-launch-card'
import galataShot from '../../../../public/projects/galata-finance-dashboard.webp'
import { getLanguageLabel, getPostsByCategory, type Post } from '@/lib/writing'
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
  const { title, description } = getDictionary(locale).investing
  return pageMetadata(locale, '/investing', { title, description })
}

function PostLink({ locale, post }: { locale: Locale; post: Post }) {
  const languageLabel = getLanguageLabel(post, locale)
  return (
    <Link href={localizePath(locale, `/writing/${post.slug}`)} className={styles.row}>
      <h3 lang={post.language} className={styles.rowTitle}>
        <bdi>{post.title}</bdi>
      </h3>
      {post.summary ? (
        <p lang={post.language} className={styles.rowSummary}>
          <bdi>{post.summary}</bdi>
        </p>
      ) : null}
      <div className={styles.rowMeta}>
        {languageLabel ? <span>{languageLabel}</span> : null}
        <time dateTime={post.date}>
          {formatDate(post.date, locale, { year: 'numeric', month: 'short', day: 'numeric' })}
        </time>
      </div>
    </Link>
  )
}

function Journal({ locale, posts }: { locale: Locale; posts: Post[] }) {
  const years = new Map<string, Post[]>()
  for (const post of posts) {
    const year = /^\d{4}/.test(post.date) ? post.date.slice(0, 4) : ''
    const list = years.get(year) ?? []
    list.push(post)
    years.set(year, list)
  }
  const grouped = years.size > 1
  return (
    <div className={styles.rows}>
      {grouped
        ? [...years.entries()].map(([year, yearPosts]) => (
            <IndexGroup key={year} label={year}>
              {yearPosts.map((post) => (
                <PostLink key={post.slug} locale={locale} post={post} />
              ))}
            </IndexGroup>
          ))
        : posts.map((post) => <PostLink key={post.slug} locale={locale} post={post} />)}
    </div>
  )
}

function Principles({
  locale,
  title,
  items,
  toolTitle,
  bookshelf,
  resources,
}: {
  locale: Locale
  title: string
  items: string[]
  toolTitle: string
  bookshelf: string
  resources: string
}) {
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
      <h2 className={styles.toolTitle}>{toolTitle}</h2>
      <AppLaunchCard
        locale={locale}
        href="https://app.galatafinance.com"
        name="Galata Finance"
        platform={locale === 'tr' ? 'Web uygulaması' : 'Web app'}
        image={galataShot}
        variant="galata"
      />
      <p className={styles.toolLinks}>
        <Link href={localizePath(locale, '/projects/galata-finance')}>
          {locale === 'tr' ? 'Galata Finance incelemesi' : 'Galata Finance case'} <span aria-hidden="true">→</span>
        </Link>
        <Link href={localizePath(locale, '/bookshelf')}>
          {bookshelf} <span aria-hidden="true">→</span>
        </Link>
        <Link href={localizePath(locale, '/resources')}>
          {resources} <span aria-hidden="true">→</span>
        </Link>
      </p>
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
          <Principles
            locale={locale}
            title={t.principlesTitle}
            items={t.principles}
            toolTitle={t.toolTitle}
            bookshelf={t.bookshelfLink}
            resources={t.resourcesLink}
          />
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
            <>
              <p className={styles.scope}>
                {locale === 'tr'
                  ? `${ordered.length} yayımlanmış not · Son not: ${formatDate(ordered[0].date, locale, { year: 'numeric', month: 'short', day: 'numeric' })}`
                  : `${ordered.length} published ${ordered.length === 1 ? 'note' : 'notes'} · Latest: ${formatDate(ordered[0].date, locale, { year: 'numeric', month: 'short', day: 'numeric' })}`}
              </p>
              <Journal locale={locale} posts={ordered} />
            </>
          ) : (
            <p className={styles.empty}>{t.empty}</p>
          )}
        </div>
        <Principles
          locale={locale}
          title={t.principlesTitle}
          items={t.principles}
          toolTitle={t.toolTitle}
          bookshelf={t.bookshelfLink}
          resources={t.resourcesLink}
        />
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
