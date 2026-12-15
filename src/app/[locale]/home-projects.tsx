import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { StatusBadge } from '@/components/status-badge'
import { TransitionLink } from '@/components/transition-link'
import { localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { Project } from '@/lib/projects'
import galataDashboard from '../../../public/projects/galata-finance-dashboard.webp'
import receiptsEn from '../../../public/projects/receipts-en.webp'
import receiptsTr from '../../../public/projects/receipts-tr.webp'
import placeTimerIcon from '../../../public/projects/place-timer-icon.webp'
import shopthreadIcon from '../../../public/projects/shopthread-icon.webp'
import styles from './home.module.css'

const icons: Partial<Record<string, StaticImageData>> = {
  'place-timer': placeTimerIcon,
  shopthread: shopthreadIcon,
}

const priority: Partial<Record<string, number>> = {
  receipts: 0,
  'galata-finance': 1,
  'place-timer': 2,
  shopthread: 3,
}

export function HomeProjects({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const { home: t, projects: pt } = getDictionary(locale)
  const studio = projects.find((project) => project.featured)
  const featured = projects
    .filter((project) => !project.featured && project.slug !== 'ardaipek-net' &&
      (project.status === 'live' || project.status === 'earlyAccess'))
    .sort((a, b) => (priority[a.slug] ?? 4) - (priority[b.slug] ?? 4))
  const hrefFor = (project: Project) => localizePath(locale, `/projects/${project.slug}`)

  if (!studio && featured.length === 0) return null

  return (
    <section className="mb-16" aria-labelledby="home-building">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2">
        <h2 id="home-building" className="type-title text-3xl">{t.building}</h2>
        {studio?.detail && (
          <TransitionLink
            href={hrefFor(studio)}
            direction="nav-forward"
            className="text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 dark:text-stone-300 dark:decoration-stone-500"
          >
            {studio.name}
          </TransitionLink>
        )}
      </div>

      <ul className="grid gap-3 sm:grid-cols-12">
        {featured.map((project) => {
          const isReceipts = project.slug === 'receipts'
          const isGalata = project.slug === 'galata-finance'
          const isPicture = isReceipts || isGalata
          const icon = icons[project.slug]
          const appUrl = isGalata ? project.links?.find((link) => link.kind === 'webApp')?.href : undefined
          const className = isPicture
            ? 'group flex h-full flex-col overflow-hidden rounded-xl border border-stone-300 dark:border-stone-700'
            : 'group flex h-full items-start gap-3 border-t border-stone-300 px-1 py-3 dark:border-stone-700'

          const content = (
            <>
              {isReceipts && (
                <div className={styles.receiptStage} aria-hidden="true">
                  <Image src={locale === 'tr' ? receiptsTr : receiptsEn} alt="" sizes="180px" className={styles.receiptImage} />
                </div>
              )}
              {isGalata && (
                <div className={styles.galataStage}>
                  <Image src={galataDashboard} alt="" sizes="(min-width: 640px) 248px, 350px" className={`${styles.galataImage} invert-[.92] hue-rotate-180 dark:invert-0 dark:hue-rotate-0`} />
                  <span className="absolute bottom-2 right-2 rounded bg-white/85 px-2 py-1 text-xs text-stone-700 dark:bg-black/80 dark:text-stone-200">
                    {t.sampleData}
                  </span>
                </div>
              )}
              {icon && <Image src={icon} alt="" width={44} height={44} className="size-11 shrink-0 rounded-xl" />}
              <div className={isPicture ? 'grow bg-white px-4 py-3 dark:bg-stone-900' : 'min-w-0'}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                  <h3 className={`type-title leading-tight group-hover:text-amber-800 dark:group-hover:text-amber-400 ${isPicture ? 'text-xl' : 'text-base'}`}>
                    {project.name}
                  </h3>
                  <StatusBadge status={project.status} label={pt.status[project.status]} />
                </div>
                <p className="mt-1 text-sm leading-relaxed text-stone-700 dark:text-stone-300">{project.tagline}</p>
                {appUrl && (
                  <span className="mt-2 block text-xs font-medium text-stone-700 underline underline-offset-4 dark:text-stone-300">
                    {pt.links.webApp}
                  </span>
                )}
              </div>
            </>
          )

          return (
            <li key={project.slug} className={isReceipts ? 'sm:col-span-7' : isGalata ? 'sm:col-span-5' : 'sm:col-span-6'}>
              {appUrl ? (
                <a href={appUrl} className={className}>{content}</a>
              ) : project.detail ? (
                <TransitionLink href={hrefFor(project)} direction="nav-forward" className={className}>
                  {content}
                </TransitionLink>
              ) : (
                <div className={className}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>

      <Link
        href={localizePath(locale, '/projects')}
        className="mt-4 inline-block text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 dark:text-stone-300 dark:decoration-stone-500"
      >
        {t.allProjects}
      </Link>
    </section>
  )
}
