import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectEvidenceBlock } from '@/components/project-evidence'
import { QuoteVerification } from '@/components/quote-verification'
import { StatusBadge } from '@/components/status-badge'
import { TagList } from '@/components/tag-list'
import { Interior, PageTitle } from '@/components/interior-frame'
import { TransitionLink } from '@/components/transition-link'
import {
  DirectionalTransition,
  ViewTransition,
  projectTitleName,
} from '@/components/view-transition'
import { isLocale, localeTags, localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { detailSlugs, getProject } from '@/lib/projects'
import styles from '../../interior.module.css'

export const dynamicParams = false

export function generateStaticParams() {
  return detailSlugs.map((slug) => ({ slug }))
}

type Props = { params: Promise<{ locale: string; slug: string }> }

async function load(params: Props['params']) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return null
  const project = getProject(locale, slug)
  if (!project?.detail) return null
  return { locale, project, detail: project.detail }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params)
  if (!data) return {}
  const { locale, project } = data
  return pageMetadata(locale, `/projects/${project.slug}`, {
    title: project.name,
    description: project.tagline,
  })
}

function formatMonth(yearMonth: string, locale: Locale) {
  return new Date(`${yearMonth}-01T00:00:00Z`).toLocaleDateString(localeTags[locale], {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export default async function ProjectPage({ params }: Props) {
  const data = await load(params)
  if (!data) notFound()
  const { locale, project, detail } = data
  const t = getDictionary(locale).projects

  const facts = [
    { label: t.role, value: t.solo },
    project.platforms.length > 0
      ? { label: t.platforms, value: project.platforms.join(', ') }
      : null,
    { label: t.since, value: formatMonth(project.startedAt, locale) },
  ].filter((item) => item !== null)

  return (
    <DirectionalTransition>
      <Interior template="project">
        <article className={styles.record}>
          <TransitionLink
            href={localizePath(locale, '/projects')}
            direction="nav-back"
            className={styles.back}
          >
            ← {t.back}
          </TransitionLink>

          <header className={styles.titleBlock}>
            <div className={styles.titleRow}>
              <ViewTransition name={projectTitleName(project.slug)} share="text-morph">
                <PageTitle>{project.name}</PageTitle>
              </ViewTransition>
              <StatusBadge status={project.status} label={t.status[project.status]} />
            </div>
            <p className={styles.purpose}>{project.tagline}</p>
          </header>

          <aside className={styles.aside}>
            <dl className={styles.facts}>
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {project.links ? (
              <div className={styles.links}>
                {project.links.map(({ kind, href }) => (
                  <a key={kind} href={href} target="_blank" rel="noopener noreferrer">
                    {t.links[kind]}
                    <span aria-hidden className={styles.external}>↗</span>
                    <span className="sr-only">
                      {locale === 'tr' ? '(yeni sekmede açılır)' : '(opens in a new tab)'}
                    </span>
                  </a>
                ))}
              </div>
            ) : null}
          </aside>

          <div className={styles.body}>
            <div className={styles.copy}>
              {detail.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <section className={styles.block}>
              <h2>{t.whatItDoes}</h2>
              <ul className={styles.points}>
                {detail.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            {project.slug === 'receipts' ? <QuoteVerification locale={locale} /> : null}

            {detail.evidence ? (
              <ProjectEvidenceBlock evidence={detail.evidence} locale={locale} />
            ) : null}

            <section className={styles.block}>
              <h2>{t.whereItStands}</h2>
              <p className={styles.rowSummary}>{detail.now}</p>
            </section>

            {project.stack ? (
              <section className={styles.block}>
                <h2>{t.builtWith}</h2>
                <TagList tags={project.stack} />
              </section>
            ) : null}
          </div>
        </article>
      </Interior>
    </DirectionalTransition>
  )
}
