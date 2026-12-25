import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Interior, PageTitle } from '@/components/interior-frame'
import { StatusBadge } from '@/components/status-badge'
import { ToolScreen } from '@/components/tool-screen'
import { DirectionalTransition } from '@/components/view-transition'
import { isLocale, localizePath } from '@/i18n/config'
import { pageMetadata } from '@/i18n/metadata'
import { agentTool } from '@/lib/agent-tool'
import page from '../../interior.module.css'
import styles from './agent-tool.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return pageMetadata(locale, agentTool.path, {
    title: agentTool.name,
    description: agentTool.copy[locale].description,
  })
}

/** Text between backticks is a label from the Turkish interface. */
function Caption({ text }: { text: string }) {
  return text.split('`').map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} lang="tr">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export default async function AgentToolPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = agentTool.copy[locale]

  return (
    <DirectionalTransition>
      <Interior template="tool">
        <article className={styles.tool}>
          <Link className={page.back} href={`${localizePath(locale, '/')}#tool-title`}>
            ← {locale === 'tr' ? 'Ana sayfa' : 'Home'}
          </Link>

          <header className={styles.header}>
            <div className={`${page.titleRow} ${styles.titleRow}`}>
              <PageTitle>{agentTool.name}</PageTitle>
              <StatusBadge status="building" label={agentTool.betaLabel} />
            </div>
            <p className={page.purpose}>{copy.intro}</p>
            {copy.interfaceNote ? <p className={styles.interfaceNote}>{copy.interfaceNote}</p> : null}
          </header>

          {copy.sections.map((section) => (
            <section key={section.screen} className={styles.section}>
              <div>
                <h2>{section.title}</h2>
                <p className={styles.text}>{section.text}</p>
              </div>
              <figure className={styles.figure}>
                <ToolScreen
                  screen={section.screen}
                  variant="full"
                  alt={section.alt}
                  sizes="(max-width: 1119px) 100vw, 760px"
                  className={styles.wide}
                />
                <ToolScreen
                  screen={section.screen}
                  variant="crop"
                  alt={section.altPhone}
                  sizes="100vw"
                  className={styles.phone}
                />
                <figcaption className={styles.caption}>
                  <span className={section.captionCrop ? styles.wide : undefined}>
                    <Caption text={section.caption} />
                  </span>
                  {section.captionCrop ? (
                    <span className={styles.phone}>
                      <Caption text={section.captionCrop} />
                    </span>
                  ) : null}
                </figcaption>
              </figure>
            </section>
          ))}

          <section className={styles.section}>
            <h2>{copy.limits.title}</h2>
            <div className={styles.prose}>
              <p className={styles.text}>{copy.limits.source}</p>
              <ul className={`${page.points} ${styles.points}`}>
                {copy.limits.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <div className={styles.section}>
            <Link className={styles.next} href={localizePath(locale, agentTool.casePath)}>
              {copy.finalLink}
            </Link>
          </div>
        </article>
      </Interior>
    </DirectionalTransition>
  )
}
