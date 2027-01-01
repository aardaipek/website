import type { ProjectListRow } from '@/lib/projects'
import type { Dictionary } from '@/i18n/dictionaries'
import { kvittoTool } from '@/lib/kvitto-tool'
import { StatusBadge } from './status-badge'
import { TransitionLink } from './transition-link'
import { ViewTransition, projectTitleName } from './view-transition'
import styles from '@/app/[locale]/interior.module.css'

type Props = {
  project: ProjectListRow
  href?: string
  labels: Dictionary['projects']['status']
}

/**
 * Plain, cardless text row on /projects. No thumbnails, cards or background fills.
 * A detail page links through and morphs its title; rows keep thin line dividers and keyboard focus.
 */
export function ProjectCard({ project, href, labels }: Props) {
  const platforms = project.platforms.join(' · ')
  const body = (
    <>
      <span className={styles.rowHead}>
        <ViewTransition
          name={projectTitleName(project.slug)}
          share="text-morph"
          default="none"
        >
          <h3 className={styles.rowTitle}>{project.name}</h3>
        </ViewTransition>
        {project.slug === kvittoTool.slug ? (
          <span className={styles.sourceMark}>{kvittoTool.sourceLabel}</span>
        ) : null}
        <span className={styles.projectRowMeta}>
          {platforms ? <span className={styles.projectPlatforms}>{platforms}</span> : null}
          <StatusBadge status={project.status} label={labels[project.status]} />
        </span>
      </span>
      <p className={styles.rowSummary}>{project.contribution ?? project.tagline}</p>
    </>
  )

  return href ? (
    <TransitionLink href={href} direction="nav-forward" className={styles.row}>
      {body}
    </TransitionLink>
  ) : (
    <div className={styles.row}>{body}</div>
  )
}
