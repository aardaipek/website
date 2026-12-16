import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllPosts, getLanguageLabel } from '@/lib/writing'
import { getAgentStats } from '@/lib/agent-metrics'
import { getProjects } from '@/lib/projects'
import { formatDate } from '@/lib/format'
import { AgentStatsRail, AgentStatsStrip } from '@/components/agent-stats'
import { NewsletterClipping } from '@/components/newsletter-clipping'
import { isLocale, localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import galataDashboard from '../../../public/projects/galata-finance-dashboard.webp'
import { HomeActivity } from './home-activity'
import { HomeProjects } from './home-projects'
import styles from './home.module.css'

export const revalidate = 60

const socials = [
  { name: 'GitHub', href: 'https://github.com/aardaipek' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/ardaipek' },
  { name: 'X', href: 'https://twitter.com/aardaipek' },
  { name: 'Spotify', href: 'https://open.spotify.com/user/aardaipek' },
  { name: 'Mail', href: 'mailto:ardaipek66@gmail.com' },
]

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return pageMetadata(locale, '/', {
    description: getDictionary(locale).meta.description,
  })
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const { home: t, projects: pt, newsletter, stats: st } = getDictionary(locale)

  const [allPosts, stats] = await Promise.all([getAllPosts(), getAgentStats()])
  const posts = allPosts.slice(0, 3)
  const projects = getProjects(locale)
  const galata = projects.find((project) => project.slug === 'galata-finance' && project.status === 'live')
  const galataWebApp = galata?.links?.find((link) => link.kind === 'webApp')?.href

  return (
    <div className="relative">
      {stats ? <AgentStatsStrip locale={locale} stats={stats} t={st} className="xl:hidden" /> : null}

      <section className="mb-8 sm:mb-10">
        <h1 className="type-title mb-4 text-balance text-3xl sm:text-4xl">
          {t.greeting}{' '}
          <span aria-hidden="true" className="inline-block motion-safe:animate-[wave_2s_ease-in-out_1] origin-[70%_70%]">
            &#x270B;
          </span>
        </h1>
        <div className="space-y-4 text-stone-600 dark:text-stone-400 leading-relaxed">
          <p>
            {t.introBeforeLink}
            <a
              href="https://hiroostudio.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-900 dark:text-stone-100 font-medium underline underline-offset-2 decoration-stone-300 dark:decoration-stone-600 hover:decoration-amber-700 dark:hover:decoration-amber-500 transition-colors"
            >
              Hiroo Studio
            </a>
            {t.introAfterLink}
          </p>
          <Link
            href={localizePath(locale, '/investing')}
            className="inline-block text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 dark:text-stone-300 dark:decoration-stone-500"
          >
            {t.investmentJournal}
          </Link>
        </div>
      </section>

      <NewsletterClipping
        locale={locale}
        t={newsletter}
        className="mb-12 xl:absolute xl:left-full xl:top-0 xl:ml-12 xl:mb-0 xl:w-56 2xl:ml-[88px] 2xl:w-64"
      />

      {(stats || (galata && galataWebApp)) && (
        // Left edge from xl up: usage figures, then the Galata preview. Its top sits on the
        // top of the h1 (the strip is hidden here), mirroring the newsletter on the right.
        <div className="hidden xl:absolute xl:right-full xl:top-0 xl:mr-12 xl:flex xl:w-56 xl:flex-col xl:gap-8 2xl:mr-[88px]">
          {stats ? <AgentStatsRail locale={locale} stats={stats} t={st} /> : null}
          {stats && galata && galataWebApp ? (
            // Decorative rule: keeps the usage figures from reading as part of the Galata card.
            <div aria-hidden="true" className="border-t border-stone-300 dark:border-stone-700" />
          ) : null}
          {galata && galataWebApp && (
            <a
              href={galataWebApp}
              className={`relative block w-full overflow-hidden rounded-lg border border-stone-300 bg-stone-100 text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600 dark:border-white/10 dark:bg-stone-950 dark:text-white dark:focus-visible:outline-emerald-500 ${styles.projectPreview}`}
            >
              <Image
                src={galataDashboard}
                alt=""
                sizes="224px"
                className={`aspect-[14/9] w-full scale-[1.03] object-cover blur-[1.1px] invert-[.92] hue-rotate-180 dark:invert-0 dark:hue-rotate-0`}
              />
              <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-stone-100 via-stone-100/70 to-transparent p-3 dark:from-black dark:via-black/70">
                <span className="type-title text-lg leading-tight">{galata.name}</span>
                <span className={`text-xs leading-tight text-stone-700 motion-safe:transition-opacity dark:text-stone-200 ${styles.previewDetail}`}>
                  {pt.links.webApp}
                </span>
              </span>
              <span className="absolute right-2 top-2 grid size-4 place-items-center rounded-full border border-emerald-600/50 bg-emerald-50 dark:border-emerald-400/60 dark:bg-emerald-950">
                <span className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
                <span className="sr-only">{pt.status[galata.status]}</span>
              </span>
            </a>
          )}
        </div>
      )}

      {/* Recent writing */}
      {posts.length > 0 ? (
        <section className="mb-14">
          <h2 className="type-title mb-3 text-2xl">
            {t.recentlyWritten}
          </h2>
          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={localizePath(locale, `/writing/${post.slug}`)}
                className="group block py-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="min-w-0 font-medium text-stone-900 group-hover:underline dark:text-stone-100">
                    <span lang={post.language}>{post.title}</span>
                    {getLanguageLabel(post, locale) && (
                      <span className="ml-2 text-xs font-normal text-stone-700 dark:text-stone-300">
                        {getLanguageLabel(post, locale)}
                      </span>
                    )}
                  </h3>
                  <span className="shrink-0 text-sm tabular-nums text-stone-600 dark:text-stone-400">
                    {formatDate(post.date, locale, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                {post.summary ? (
                  <p lang={post.language} className="mt-1 line-clamp-2 text-sm text-stone-700 dark:text-stone-300">
                    {post.summary}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
          <Link
            href={localizePath(locale, '/writing')}
            className="mt-3 inline-block text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 dark:text-stone-300 dark:decoration-stone-500"
          >
            {t.allPosts}
          </Link>
        </section>
      ) : null}

      <HomeProjects locale={locale} projects={projects} />
      <HomeActivity locale={locale} />

      {/* Connect */}
      <section>
        <h2 className="type-label text-stone-600 dark:text-stone-400 mb-6">
          {t.elsewhere}
        </h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {socials.map(({ name, href }) => (
            <a
              key={name}
              href={href}
              target={href.startsWith('mailto') ? undefined : '_blank'}
              rel="noopener noreferrer"
              className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors text-sm"
            >
              {name}
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
