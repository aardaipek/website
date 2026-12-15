import type { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { getAllNotionResources, type NotionResource } from '@/lib/notion'
import { Busy, IndexGroup, Interior, LoadError, PageTitle } from '@/components/interior-frame'
import { isLocale, localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import styles from '../interior.module.css'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).resources
  return pageMetadata(locale, '/resources', { title, description })
}

function ResourceIndex({ locale, resources }: { locale: Locale; resources: NotionResource[] }) {
  const categories = [...new Set(resources.map((item) => item.category))]
  return (
    <>
      {categories.map((category) => (
        <IndexGroup key={category} label={category}>
          {resources
            .filter((item) => item.category === category)
            .map((item) => (
              <a
                key={item.name}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.row}
              >
                <h3 className={styles.rowTitle}>
                  {item.name}
                  <span aria-hidden className={styles.external}>↗</span>
                </h3>
                {item.description ? <p className={styles.rowSummary}>{item.description}</p> : null}
                <span className="sr-only">
                  {locale === 'tr' ? '(yeni sekmede açılır)' : '(opens in a new tab)'}
                </span>
              </a>
            ))}
        </IndexGroup>
      ))}
    </>
  )
}

async function ResourceBody({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).resources
  try {
    const resources = await getAllNotionResources()
    if (resources.length === 0) return <p className={styles.empty}>{t.empty}</p>
    return <ResourceIndex locale={locale} resources={resources} />
  } catch {
    return (
      <LoadError
        message={t.unavailable}
        retry={t.retry}
        href={localizePath(locale, '/resources')}
      />
    )
  }
}

export default async function ResourcesPage({ params }: Props) {
  await connection()
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).resources

  return (
    <Interior template="resources">
      <header className={styles.header}>
        <PageTitle>{t.title}</PageTitle>
        <p className={styles.lede}>{t.intro}</p>
      </header>
      <Suspense fallback={<Busy>{t.loading}</Busy>}>
        <ResourceBody locale={locale} />
      </Suspense>
    </Interior>
  )
}
