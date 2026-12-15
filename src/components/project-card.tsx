import Image, { type StaticImageData } from 'next/image'
import type { Project } from '@/lib/projects'
import type { Dictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/i18n/config'
import { StatusBadge } from './status-badge'
import { TransitionLink } from './transition-link'
import { ViewTransition, projectTitleName } from './view-transition'
import styles from '@/app/[locale]/interior.module.css'
import galataDashboard from '../../public/projects/galata-finance-dashboard.webp'
import receiptsEn from '../../public/projects/receipts-en.webp'
import receiptsTr from '../../public/projects/receipts-tr.webp'
import placeTimerIcon from '../../public/projects/place-timer-icon.webp'
import shopthreadIcon from '../../public/projects/shopthread-icon.webp'

type Props = {
  project: Project
  href?: string
  labels: Dictionary['projects']['status']
  locale: Locale
}

function markFor(slug: string, locale: Locale): StaticImageData | null {
  if (slug === 'receipts') return locale === 'tr' ? receiptsTr : receiptsEn
  if (slug === 'galata-finance') return galataDashboard
  if (slug === 'place-timer') return placeTimerIcon
  if (slug === 'shopthread') return shopthreadIcon
  return null
}

/**
 * Row on /projects. A detail page links through and morphs its title.
 * Projects without a detail page stay plain text: no arrow, no link.
 */
export function ProjectCard({ project, href, labels, locale }: Props) {
  const mark = markFor(project.slug, locale)
  const body = (
    <>
      {mark ? (
        <Image
          src={mark}
          alt=""
          width={56}
          height={56}
          className={`${styles.mark} ${
            project.slug === 'galata-finance'
              ? 'invert-[.92] hue-rotate-180 dark:invert-0 dark:hue-rotate-0'
              : ''
          }`}
        />
      ) : null}
      <span>
        <span className={styles.rowHead}>
          <ViewTransition
            name={projectTitleName(project.slug)}
            share="text-morph"
            default="none"
          >
            <h3 className={styles.rowTitle}>{project.name}</h3>
          </ViewTransition>
          <StatusBadge status={project.status} label={labels[project.status]} />
        </span>
        <p className={styles.rowSummary}>{project.tagline}</p>
      </span>
    </>
  )

  const className = `${styles.row} ${mark ? styles.withMark : ''}`

  return href ? (
    <TransitionLink href={href} direction="nav-forward" className={className}>
      {body}
    </TransitionLink>
  ) : (
    <div className={className}>{body}</div>
  )
}
