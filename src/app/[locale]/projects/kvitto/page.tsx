import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Interior, PageTitle } from '@/components/interior-frame'
import { DirectionalTransition } from '@/components/view-transition'
import { isLocale, localizePath } from '@/i18n/config'
import { pageMetadata } from '@/i18n/metadata'
import { kvittoTool } from '@/lib/kvitto-tool'
import page from '../../interior.module.css'
import styles from './kvitto.module.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return pageMetadata(locale, kvittoTool.path, {
    title: kvittoTool.name,
    description: kvittoTool.copy[locale].description,
  })
}

export default async function KvittoPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const copy = kvittoTool.copy[locale]

  return (
    <DirectionalTransition>
      <Interior template="tool">
        <article className={styles.page}>
          <Link className={page.back} href={localizePath(locale, '/projects')}>
            ← {locale === 'tr' ? 'Projeler' : 'Projects'}
          </Link>

          <header className={styles.header}>
            <div className={`${page.titleRow} ${styles.titleRow}`}>
              <PageTitle>
                <bdi>{kvittoTool.name}</bdi>
              </PageTitle>
            </div>
            <p className={page.purpose}>{copy.intro}</p>
          </header>

          <section className={styles.split}>
            <div>
              <h2>{copy.whatItDoesTitle}</h2>
              <p className={styles.text}>{copy.whatItDoes}</p>
            </div>
            <figure className={styles.figure}>
              <pre className={styles.receipt} dir="ltr">
                <code>{kvittoTool.example}</code>
              </pre>
              <figcaption className={styles.caption}>{copy.exampleCaption}</figcaption>
            </figure>
          </section>

          <section className={styles.section}>
            <h2>{copy.numbersTitle}</h2>
            <p className={styles.text}>{copy.numbers}</p>
          </section>

          <section className={styles.section}>
            <h2>{copy.privacyTitle}</h2>
            <p className={styles.text}>{copy.privacy}</p>
          </section>

          <section className={styles.section}>
            <h2>{copy.limitsTitle}</h2>
            <div className={styles.prose}>
              <p className={styles.text}>{copy.limitsSource}</p>
              <ul className={`${page.points} ${styles.points}`}>
                {copy.limits.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className={styles.section}>
            <h2>{copy.sourceTitle}</h2>
            <a className={styles.next} href={kvittoTool.repo} target="_blank" rel="noopener noreferrer">
              {copy.githubLabel} <span aria-hidden="true">↗</span>
              <span className={styles.srOnly}>{copy.newTab}</span>
            </a>
          </section>
        </article>
      </Interior>
    </DirectionalTransition>
  )
}
