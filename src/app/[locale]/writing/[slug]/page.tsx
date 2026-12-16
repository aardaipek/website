import { type ComponentProps } from 'react'
import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { getPostBySlug, getAllPosts, getCategoryLabel, getLanguageLabel, type Post } from '@/lib/writing'
import { WritingNewsletterLink } from '@/components/writing-newsletter-link'
import { Interior, LoadError, PageTitle } from '@/components/interior-frame'
import { formatDate } from '@/lib/format'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { SafeArticle } from '@/components/safe-article'
import remarkGfm from 'remark-gfm'
import type { Metadata } from 'next'
import { isLocale, localeTags, localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import styles from '../../interior.module.css'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const post = await getPostBySlug(slug).catch(() => null)
  if (!post) return {}

  const base = pageMetadata(locale, `/writing/${slug}`, {
    title: post.title,
    description: post.summary,
  })
  // A post exists in one language only: both interface routes point at the
  // route that matches it, and no translation is advertised through hreflang.
  const url = localizePath(post.language, `/writing/${slug}`)
  return {
    ...base,
    alternates: {
      ...base.alternates,
      canonical: url,
      languages: { [localeTags[post.language]]: url },
    },
    openGraph: {
      ...base.openGraph,
      url,
      locale: localeTags[post.language].replace('-', '_'),
      type: 'article',
      publishedTime: post.date,
    },
  }
}

function mdxComponents(scrollLabel: string) {
  return {
    pre: (props: ComponentProps<'pre'>) => (
      <div className={styles.scroll} tabIndex={0} role="region" aria-label={scrollLabel}>
        <pre {...props} />
      </div>
    ),
    table: (props: ComponentProps<'table'>) => (
      <div className={styles.scroll} tabIndex={0} role="region" aria-label={scrollLabel}>
        <table {...props} />
      </div>
    ),
  }
}

function Article({ locale, post }: { locale: Locale; post: Post }) {
  const t = getDictionary(locale)
  const languageLabel = getLanguageLabel(post, locale)
  const scrollLabel = locale === 'tr' ? 'Yatay kaydır' : 'Scroll horizontally'
  const hasMargin = Boolean(post.category || languageLabel)

  return (
    <Interior template="writing-article">
      <article className={styles.article}>
        <Link href={localizePath(locale, '/writing')} className={styles.back}>
          ← {t.nav.writing}
        </Link>
        <div className={styles.titleBlock}>
          <PageTitle lang={post.language}>{post.title}</PageTitle>
          <time className={styles.dateline} dateTime={post.date}>
            {formatDate(post.date, locale, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </time>
        </div>
        {hasMargin ? (
          <aside className={styles.aside}>
            {post.category ? <p>{getCategoryLabel(post.category, locale)}</p> : null}
            {languageLabel ? <p>{languageLabel}</p> : null}
          </aside>
        ) : null}
        <div className={styles.body}>
          {post.content.trim() ? (
            <div lang={post.language} className="prose">
              {post.body === 'safe' ? (
                <SafeArticle
                  blocks={post.blocks}
                  text={post.content}
                  scrollClassName={styles.scroll}
                  scrollLabel={scrollLabel}
                />
              ) : (
                <MDXRemote
                  source={post.content}
                  components={mdxComponents(scrollLabel)}
                  options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                />
              )}
            </div>
          ) : null}
          <div className={styles.follow}>
            <WritingNewsletterLink locale={locale} />
          </div>
        </div>
      </article>
    </Interior>
  )
}

export default async function PostPage({ params }: Props) {
  await connection()
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).writing
  let post
  try {
    post = await getPostBySlug(slug)
  } catch {
    return (
      <Interior template="writing-article">
        <LoadError
          message={t.unavailable}
          retry={t.retry}
          href={localizePath(locale, `/writing/${slug}`)}
        />
      </Interior>
    )
  }
  if (!post) notFound()
  return <Article locale={locale} post={post} />
}
