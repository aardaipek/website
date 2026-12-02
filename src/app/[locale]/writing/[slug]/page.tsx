import { notFound } from 'next/navigation'
import { getPostBySlug, getAllPosts, getCategoryLabel, getLanguageLabel } from '@/lib/writing'
import { WritingNewsletterLink } from '@/components/writing-newsletter-link'
import { formatDate } from '@/lib/format'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { Metadata } from 'next'
import { isLocale, localeTags, localizePath } from '@/i18n/config'
import { pageMetadata } from '@/i18n/metadata'

export const revalidate = 60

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
  const post = await getPostBySlug(slug)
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

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const post = await getPostBySlug(slug)
  if (!post) notFound()
  const languageLabel = getLanguageLabel(post, locale)

  return (
    <article>
      <header className="mb-10">
        <h1 lang={post.language} className="type-title text-3xl mb-3">{post.title}</h1>
        <div className="flex items-center gap-3 text-sm text-stone-500 dark:text-stone-400">
          <time dateTime={post.date}>
            {formatDate(post.date, locale, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </time>
          {post.category ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{getCategoryLabel(post.category, locale)}</span>
            </>
          ) : null}
          {languageLabel ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{languageLabel}</span>
            </>
          ) : null}
        </div>
      </header>
      <div lang={post.language} className="prose">
        <MDXRemote
          source={post.content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </div>
      <WritingNewsletterLink locale={locale} />
    </article>
  )
}
