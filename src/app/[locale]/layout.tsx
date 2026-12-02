import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Gloock, IBM_Plex_Mono, Newsreader } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { Nav } from '@/components/nav'
import { Footer } from '@/components/footer'
import { isLocale, localeTags, localizePath, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { photos } from '@/lib/photos'
import '../globals.css'

// Type system: a newsprint headline face over a reading serif, mono for labels.
// latin-ext carries the Turkish letters (ğ, ş, ı, İ).
const display = Gloock({
  weight: '400',
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display',
  display: 'swap',
})

const body = Newsreader({
  subsets: ['latin', 'latin-ext'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--font-body',
  display: 'swap',
})

const mono = IBM_Plex_Mono({
  weight: ['400', '500'],
  subsets: ['latin', 'latin-ext'],
  variable: '--font-mono',
  display: 'swap',
})

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { description } = getDictionary(locale).meta

  return {
    metadataBase: new URL('https://ardaipek.net'),
    title: {
      default: 'Arda Ipek',
      template: '%s | Arda Ipek',
    },
    description,
    openGraph: {
      title: 'Arda Ipek',
      description,
      url: localizePath(locale, '/'),
      siteName: 'Arda Ipek',
      locale: localeTags[locale].replace('-', '_'),
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title: 'Arda Ipek',
      description,
      creator: '@aardaipek',
    },
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      types: {
        'application/rss+xml': '/rss.xml',
      },
    },
  }
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { nav } = getDictionary(locale)

  // Top menu keeps five pages so it fits the column; Bookshelf and Resources live in the footer.
  // "Photos" appears only once the manifest has something in it.
  const pages = [
    'writing',
    'investing',
    'projects',
    ...(photos.length > 0 ? (['photos'] as const) : []),
    'about',
  ] as const
  const toLink = (key: (typeof pages)[number] | 'bookshelf' | 'resources') => ({
    href: localizePath(locale, `/${key}`),
    label: nav[key],
  })
  const links = pages.map(toLink)
  const footerPages = (['bookshelf', 'resources'] as const).map(toLink)

  return (
    <html
      lang={locale}
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100 antialiased font-sans min-h-screen flex flex-col transition-colors duration-300">
        <ThemeProvider>
          <Nav
            homeHref={localizePath(locale, '/')}
            links={links}
            labels={{
              toggleMenu: nav.toggleMenu,
              toggleTheme: nav.toggleTheme,
              language: nav.language,
            }}
          />
          <main className="flex-1 w-full max-w-2xl mx-auto px-6 py-12">
            {children}
          </main>
          <Footer pages={footerPages} />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
