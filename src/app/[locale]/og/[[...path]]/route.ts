import { isLocale, locales } from '@/i18n/config'
import { caseSlugs } from '@/lib/cases'
import { photos } from '@/lib/photos'
import { detailSlugs } from '@/lib/projects'
import { renderSocialCard } from '@/lib/social-card'
import { staticCardTitle } from '@/lib/social-card-title'
import { getAllPosts, getPostBySlug } from '@/lib/writing'

/** Share image (1200 x 630 PNG) for every public page, built once per locale and path. */
export const dynamic = 'force-static'
export const dynamicParams = false

type Props = { params: Promise<{ locale: string; path?: string[] }> }

export async function generateStaticParams() {
  const posts = await getAllPosts()
  const paths: string[][] = [
    [],
    ['about'],
    ['cv'],
    ['projects'],
    ['projects', 'peron'],
    ...detailSlugs.map((slug) => ['projects', slug]),
    ...caseSlugs.map((slug) => ['cases', slug]),
    ['writing'],
    ...posts.map((post) => ['writing', post.slug]),
    ['investing'],
    ['bookshelf'],
    ['resources'],
    ...(photos.length > 0 ? [['photos']] : []),
  ]
  return locales.flatMap((locale) => paths.map((path) => ({ locale, path })))
}

export async function GET(_request: Request, { params }: Props) {
  const { locale, path = [] } = await params
  if (!isLocale(locale)) return new Response('Not found', { status: 404 })

  const title =
    path.length === 2 && path[0] === 'writing'
      ? (await getPostBySlug(path[1]).catch(() => null))?.title ?? null
      : staticCardTitle(locale, path)
  if (!title) return new Response('Not found', { status: 404 })

  return renderSocialCard(title)
}
