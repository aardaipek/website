import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectCard } from '@/components/project-card'
import { IndexGroup, Interior, PageTitle } from '@/components/interior-frame'
import { DirectionalTransition } from '@/components/view-transition'
import { isLocale, localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { getProjects, type Project } from '@/lib/projects'
import styles from '../interior.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).projects
  return pageMetadata(locale, '/projects', { title, description })
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).projects
  const projects = getProjects(locale)

  const groups: { title: string; items: Project[] }[] = [
    { title: t.shipped, items: projects.filter((p) => p.status === 'live') },
    { title: t.status.earlyAccess, items: projects.filter((p) => p.status === 'earlyAccess') },
    { title: t.inTheWorks, items: projects.filter((p) => p.status === 'soon' || p.status === 'building') },
    { title: t.status.paused, items: projects.filter((p) => p.status === 'paused') },
  ]

  return (
    <DirectionalTransition>
      <Interior template="projects">
        <header className={styles.header}>
          <PageTitle>{t.title}</PageTitle>
          <p className={styles.lede}>{t.intro}</p>
        </header>

        {groups.filter(({ items }) => items.length > 0).map(({ title, items }) => (
          <IndexGroup key={title} label={title}>
            {items.map((project) => (
              <ProjectCard
                key={project.slug}
                project={project}
                locale={locale}
                labels={t.status}
                href={
                  project.detail
                    ? localizePath(locale, `/projects/${project.slug}`)
                    : undefined
                }
              />
            ))}
          </IndexGroup>
        ))}
      </Interior>
    </DirectionalTransition>
  )
}
