import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { Nav } from '@/components/nav'
import { Footer } from '@/components/footer'
import { isLocale, localeTags, localizePath, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { photos } from '@/lib/photos'
import '../globals.css'

const aspekta = localFont({
  src: '../fonts/AspektaVF.woff2',
  weight: '50 1000',
  style: 'normal',
  variable: '--font-aspekta',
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
      className={aspekta.variable}
      suppressHydrationWarning
    >
      <body className="bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100 antialiased font-sans min-h-screen flex flex-col transition-colors duration-300">
        <ThemeProvider>
          <a
            href="#main-content"
            className="fixed left-4 top-2 z-50 flex min-h-11 -translate-y-[200%] items-center rounded-full bg-stone-900 px-4 text-sm font-medium text-stone-50 focus:translate-y-0 dark:bg-stone-100 dark:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700 dark:focus-visible:outline-amber-500 focus-visible:outline-offset-2"
          >
            {locale === 'tr' ? 'Ana içeriğe geç' : 'Skip to content'}
          </a>
          <Nav
            homeHref={localizePath(locale, '/')}
            links={links}
            labels={{
              toggleMenu: nav.toggleMenu,
              toggleTheme: nav.toggleTheme,
              language: nav.language,
            }}
          />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 w-full max-w-2xl mx-auto px-6 py-12"
          >
            {children}
          </main>
          <Footer pages={footerPages} />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
