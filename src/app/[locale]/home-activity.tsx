import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { localeTags, localizePath, type Locale } from '@/i18n/config'
import { formatDate } from '@/lib/format'
import { getGitHubContributions, githubProfile } from '@/lib/github-contributions'
import { selectedPosts, selectedRides, xProfile } from '@/lib/personal-activity'
import styles from './home-activity.module.css'

const labels = {
  tr: {
    title: 'Son zamanlarda',
    githubLink: 'GitHub profili',
    contributionCount: (count: string) => `${count} katkı`,
    calendar: 'GitHub katkı takvimi',
    less: 'Az',
    more: 'Çok',
    monthly: 'Aylık katkı sayıları',
    posts: 'X’ten seçtiklerim',
    xLink: 'X profilim',
    cycling: 'Bisiklet',
    rides: 'Seçili bisiklet sürüşleri',
    photos: 'Fotoğraflar',
    minutes: 'dk',
  },
  en: {
    title: 'Lately',
    githubLink: 'GitHub profile',
    contributionCount: (count: string) => `${count} ${count === '1' ? 'contribution' : 'contributions'}`,
    calendar: 'GitHub contribution calendar',
    less: 'Less',
    more: 'More',
    monthly: 'Monthly contribution totals',
    posts: 'Selected posts on X',
    xLink: 'My X profile',
    cycling: 'Cycling',
    rides: 'Selected rides',
    photos: 'Photos',
    minutes: 'min',
  },
}

const linkClass = 'text-sm font-medium text-stone-700 underline decoration-stone-400 underline-offset-4 hover:text-stone-950 dark:text-stone-300 dark:decoration-stone-500 dark:hover:text-white'
const dateClass = 'text-xs tabular-nums text-stone-600 dark:text-stone-400'

export async function HomeActivity({ locale }: { locale: Locale }) {
  const t = labels[locale]
  const days = await getGitHubContributions()
  const number = new Intl.NumberFormat(localeTags[locale])
  const dateFormatter = new Intl.DateTimeFormat(localeTags[locale], { dateStyle: 'medium', timeZone: 'UTC' })
  const date = (value: string) => dateFormatter.format(new Date(value))
  const months = new Map<string, number>()
  for (const day of days) {
    const month = day.date.slice(0, 7)
    months.set(month, (months.get(month) ?? 0) + day.count)
  }
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const firstDay = days[0]
  const lastDay = days.at(-1)
  const firstRow = firstDay ? new Date(firstDay.date).getUTCDay() + 1 : 1

  return (
    <section aria-labelledby="home-activity" className="mb-14">
      <h2 id="home-activity" className="type-title mb-4 text-2xl">{t.title}</h2>

      <div className="rounded-xl border border-stone-200 px-4 py-4 dark:border-stone-800 sm:px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-semibold">GitHub</h3>
          <a href={githubProfile} className={linkClass}>{t.githubLink} ↗</a>
        </div>
        {firstDay && lastDay && (
          <figure className="mt-3">
            <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="text-sm tabular-nums">{t.contributionCount(number.format(total))}</span>
              <span className={dateClass}>{date(firstDay.date)} – {date(lastDay.date)}</span>
            </figcaption>
            <div className={styles.scroll} tabIndex={0} role="region" aria-label={t.calendar}>
              <div className={styles.calendar} style={{ '--first-row': firstRow } as CSSProperties} aria-hidden="true">
                {days.map((day) => (
                  <span
                    key={day.date}
                    className={styles.cell}
                    data-level={day.level}
                    title={`${date(day.date)} · ${t.contributionCount(number.format(day.count))}`}
                  />
                ))}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-end gap-1.5" aria-hidden="true">
              <span className={dateClass}>{t.less}</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span key={level} className={`${styles.cell} size-2.5`} data-level={level} />
              ))}
              <span className={dateClass}>{t.more}</span>
            </div>
            <details className="mt-2 text-xs text-stone-600 dark:text-stone-400">
              <summary className="w-fit cursor-pointer">{t.monthly}</summary>
              <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
                {Array.from(months, ([month, count]) => (
                  <div key={month} className="flex justify-between gap-2">
                    <dt>{formatDate(`${month}-01`, locale, { month: 'short', year: 'numeric', timeZone: 'UTC' })}</dt>
                    <dd className="tabular-nums">{number.format(count)}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </figure>
        )}
      </div>

      <div className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-8">
        <section className="min-w-0 border-t border-stone-200 pt-3 dark:border-stone-800">
          <h3 className="mb-2 font-semibold">{selectedPosts.length ? t.posts : 'X'}</h3>
          {selectedPosts.length > 0 && (
            <ul className="mb-3 divide-y divide-stone-200 dark:divide-stone-800">
              {selectedPosts.slice(0, 3).map((post) => (
                <li key={post.href}>
                  <a href={post.href} className="group block py-2">
                    <p lang={post.language} className="break-words text-sm group-hover:underline">{post.text}</p>
                    <time dateTime={post.date} className={dateClass}>{date(post.date)}</time>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a href={xProfile} className={linkClass}>{t.xLink} ↗</a>
        </section>

        <section className="min-w-0 border-t border-stone-200 pt-3 dark:border-stone-800">
          <h3 className="mb-2 font-semibold">{selectedRides.length ? t.rides : t.cycling}</h3>
          {selectedRides.length > 0 ? (
            <ul className="divide-y divide-stone-200 dark:divide-stone-800">
              {selectedRides.slice(0, 3).map((ride) => (
                <li key={ride.href}>
                  <a href={ride.href} className="group flex items-center gap-3 py-2">
                    {ride.photo && (
                      <Image src={ride.photo.src} alt={ride.photo.alt} width={64} height={64} className="size-12 shrink-0 rounded object-cover" />
                    )}
                    <div>
                      <p className="break-words text-sm font-medium group-hover:underline">{ride.title} ↗</p>
                      <p className={dateClass}>
                        <time dateTime={ride.date}>{date(ride.date)}</time>
                        {' · '}{number.format(ride.distanceKm)} km
                        {' · '}{number.format(ride.movingMinutes)} {t.minutes}
                      </p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Link href={localizePath(locale, '/photos')} className={`group block ${linkClass}`}>
              <Image
                src="/photos/bisiklet.jpg"
                alt=""
                width={600}
                height={336}
                sizes="(min-width: 640px) 300px, 100vw"
                className="mb-2 aspect-[16/9] w-full rounded-md object-cover"
              />
              {t.photos}
            </Link>
          )}
        </section>
      </div>
    </section>
  )
}
