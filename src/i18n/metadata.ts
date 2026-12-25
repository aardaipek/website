import type { Metadata } from 'next'
import { localeTags, localizePath, locales, type Locale } from './config'

const SITE_NAME = 'Arda Ipek'
const CARD = { width: 1200, height: 630 } as const

/** Share image route for a page: `/og` on the home page, `/og/projects/peron` elsewhere, prefixed by locale like the page. */
export function socialCardPath(locale: Locale, path: string): string {
  return localizePath(locale, path === '/' ? '/og' : `/og${path}`)
}

/** Title, description, canonical URL, hreflang alternates, Open Graph and a large Twitter card for one page. */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description?: string }
): Metadata {
  const languages = Object.fromEntries(
    locales.map((l) => [localeTags[l], localizePath(l, path)])
  )
  const url = localizePath(locale, path)
  const image = socialCardPath(locale, path)
  const alt = title ?? SITE_NAME

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...languages, 'x-default': path },
      types: { 'application/rss+xml': '/rss.xml' },
    },
    // A page's openGraph and twitter objects replace the layout's, so the site fields are repeated here.
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: localeTags[locale].replace('-', '_'),
      type: 'website',
      images: [{ url: image, ...CARD, alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@aardaipek',
      images: [{ url: image, alt }],
    },
  }
}
