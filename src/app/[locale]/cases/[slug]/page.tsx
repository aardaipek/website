import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Interior, PageTitle } from '@/components/interior-frame'
import { isLocale, localizePath, type Locale } from '@/i18n/config'
import { pageMetadata } from '@/i18n/metadata'
import { caseSlugs, getCase, type CaseBlock } from '@/lib/cases'
import page from '../../interior.module.css'
import styles from './case.module.css'

export const dynamicParams = false

export function generateStaticParams() {
  return caseSlugs.map((slug) => ({ slug }))
}

type Props = { params: Promise<{ locale: string; slug: string }> }

async function load(params: Props['params']) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return null
  const content = getCase(locale, slug)
  if (!content) return null
  return { locale, slug, content }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params)
  if (!data) return {}
  return pageMetadata(data.locale, `/cases/${data.slug}`, {
    title: data.content.title,
    description: data.content.description,
  })
}

/** Text between backticks is rendered as inline code. */
function Inline({ text }: { text: string }) {
  return text.split('`').map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className={styles.code}>
        {part}
      </code>
    ) : (
      part
    ),
  )
}

function Table({ block }: { block: Extract<CaseBlock, { kind: 'table' }> }) {
  return (
    <div className={styles.tableRegion} role="region" tabIndex={0} aria-label={block.label}>
      <table className={styles.table}>
        <thead>
          <tr>
            {block.head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={index}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Consecutive paragraphs share one `copy` wrapper so the paragraph rhythm matches the project pages. */
function Blocks({ blocks, locale }: { blocks: CaseBlock[]; locale: Locale }) {
  const groups: React.ReactNode[] = []
  let paragraphs: string[] = []

  const flush = () => {
    if (paragraphs.length === 0) return
    const run = paragraphs
    groups.push(
      <div className={page.copy} key={`copy-${groups.length}`}>
        {run.map((text) => (
          <p key={text}>
            <Inline text={text} />
          </p>
        ))}
      </div>,
    )
    paragraphs = []
  }

  blocks.forEach((block) => {
    if (block.kind === 'p') {
      paragraphs.push(block.text)
      return
    }
    flush()
    if (block.kind === 'ul') {
      groups.push(
        <ul className={page.points} key={`ul-${groups.length}`}>
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>,
      )
    } else if (block.kind === 'links') {
      groups.push(
        <ul className={page.links} key={`links-${groups.length}`}>
          {block.items.map((item) => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                <Inline text={item.label} />
                <span aria-hidden className={page.external}>↗</span>
                <span className="sr-only">
                  {locale === 'tr' ? '(yeni sekmede açılır)' : '(opens in a new tab)'}
                </span>
              </a>
            </li>
          ))}
        </ul>,
      )
    } else {
      groups.push(<Table key={`table-${groups.length}`} block={block} />)
    }
  })
  flush()

  return <>{groups}</>
}

export default async function CasePage({ params }: Props) {
  const data = await load(params)
  if (!data) notFound()
  const { locale, content } = data

  return (
    <Interior template="case">
      <article className={page.record}>
        <Link href={localizePath(locale, '/cv')} className={page.back}>
          ← CV
        </Link>

        <header className={page.titleBlock}>
          <PageTitle>{content.title}</PageTitle>
          <p className={page.purpose}>{content.lead}</p>
        </header>

        <div className={page.body}>
          {content.sections.map((section) => (
            <section className={page.block} key={section.heading}>
              <h2>{section.heading}</h2>
              <Blocks blocks={section.blocks} locale={locale} />
            </section>
          ))}
        </div>
      </article>
    </Interior>
  )
}
