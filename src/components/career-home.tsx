import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { agentTool } from '@/lib/agent-tool'
import { kvittoTool } from '@/lib/kvitto-tool'
import type { AgentStats } from '@/lib/agent-metrics'
import type { ActiveAgentsSample } from '@/lib/agent-activity'
import { formatCount } from '@/lib/format-count'
import { formatDate } from '@/lib/format'
import { getCategoryLabel, getLanguageLabel, type Post } from '@/lib/writing'
import type { Project } from '@/lib/projects'
import {
  availability,
  careerBlurb,
  education,
  engineeringQuality,
  priorJobs,
  pdfFiles,
  person,
  summary,
  skills,
  aiProjects,
  hirooRole,
  labels,
  tx,
} from '@/lib/career'
import { appointmentUrl } from '@/lib/meeting'
import { photos } from '@/lib/photos'
import { ActivityChart } from './activity-chart'
import { AppLaunchCard } from './app-launch-card'
import { CareerFrame } from './career-frame'
import { NewsletterClipping } from './newsletter-clipping'
import { StatusBadge } from './status-badge'
import { ToolScreen } from './tool-screen'
import { TokenBreakdown } from './token-breakdown'
import styles from '@/app/[locale]/career.module.css'
import galataShot from '../../public/projects/galata-finance-dashboard.webp'
import galataIcon from '../../public/projects/galata-finance-icon.webp'
import kvittoIcon from '../../public/projects/kvitto-icon.webp'
import receiptsEn from '../../public/projects/receipts-en.webp'
import receiptsIcon from '../../public/projects/receipts-icon.webp'
import receiptsTr from '../../public/projects/receipts-tr.webp'

const homeProjects: {
  slug: 'galata-finance' | 'receipts' | 'kvitto'
  blurb: { tr: string; en: string }
  icon: StaticImageData
}[] = [
  {
    slug: 'galata-finance',
    blurb: {
      tr: 'Portföy ve bütçe takibi · Claude Directory eklentisi yayında',
      en: 'Portfolio and budget tracking · Live on Claude Directory',
    },
    icon: galataIcon,
  },
  {
    slug: 'receipts',
    blurb: { tr: 'WhatsApp sohbetini paylaşılabilir bir fişe çevirir', en: 'Turns a WhatsApp chat into a receipt you can share' },
    icon: receiptsIcon,
  },
  {
    slug: 'kvitto',
    blurb: {
      tr: 'Her Claude Code oturumu için yerel fiş',
      en: 'Local receipt for each Claude Code session',
    },
    icon: kvittoIcon,
  },
]

function mail() {
  return `mailto:${person.email}`
}

export function Profile({ locale, mode }: { locale: Locale; mode: 'home' | 'cv' }) {
  const home = mode === 'home'
  return (
    <div className={styles.profile}>
      <Image className={styles.face} src="/arda.jpg" alt={person.name} width={96} height={96} priority />
      <div className={styles.identity}>
        <h1 id="page-title" tabIndex={-1}>
          <bdi>{person.name}</bdi>
        </h1>
        <p className={styles.role}>{person.title}</p>
        <div className={styles.meta}>
          <span className={styles.status}>{tx(locale, availability)}</span>
          <span>{tx(locale, person.location)}</span>
        </div>
      </div>
      <div className={styles.contact}>
        {home ? (
          <Link className={styles.button} href={localizePath(locale, '/cv')}>
            {locale === 'tr' ? 'CV’yi incele' : 'View CV'} <span aria-hidden="true">↗</span>
          </Link>
        ) : (
          <Link className={styles.button} href={localizePath(locale, '/')}>
            <span aria-hidden="true">←</span> {locale === 'tr' ? 'Ana sayfa' : 'Home'}
          </Link>
        )}
        <a className={styles.textlink} href={mail()}>
          {locale === 'tr' ? 'E-posta' : 'Email'}
        </a>
      </div>
    </div>
  )
}

function CareerContact({ locale, mode }: { locale: Locale; mode: 'home' | 'cv' }) {
  const links = mode === 'home' ? [...person.links, { name: 'X', href: 'https://twitter.com/aardaipek' }] : person.links
  const meeting = appointmentUrl(process.env.MEETING_URL)
  const subject = locale === 'tr' ? 'Görüşme talebi' : 'Meeting request'
  return (
    <div className={styles.pageFoot}>
      <div>
        <strong>{locale === 'tr' ? 'İletişim' : 'Contact'}</strong>
        <div className={styles.links}>
          <a href={mail()}>{locale === 'tr' ? 'E-posta' : 'Email'}</a>
          {links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.name} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
      <div>
        <a className={styles.textlink} href={meeting ?? `${mail()}?subject=${encodeURIComponent(subject)}`} {...(meeting ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {meeting
            ? locale === 'tr'
              ? 'Görüşme planla'
              : 'Schedule a meeting'
            : locale === 'tr'
              ? 'Görüşme için e-posta gönder'
              : 'Email me to arrange a call'}
        </a>
        <p className={styles.note}>
          {meeting
            ? locale === 'tr'
              ? 'Google Takvim yeni sekmede açılır.'
              : 'Google Calendar opens in a new tab.'
            : locale === 'tr'
              ? 'Konuyu ve sana uyan birkaç saati yazabilirsin.'
              : 'Include the topic and a few times that work for you.'}
        </p>
      </div>
    </div>
  )
}

function Usage({
  locale,
  stats,
  activeAgents,
  retryHref,
}: {
  locale: Locale
  stats: AgentStats | null
  activeAgents: ActiveAgentsSample | null
  retryHref: string
}) {
  const t = getDictionary(locale).stats
  return (
    <section className={`${styles.section} ${styles.usage}`} aria-labelledby="usage-title">
      <h2 id="usage-title" className={styles.asideTitle}>
        {t.title}
      </h2>
      <p className={styles.note}>{t.period}</p>
      <ul className={styles.metricList}>
        {stats?.tokens ? (
          <li className={styles.metricRow} data-metric="tokens">
            {stats.tokens.tools.length > 0 ? (
              <TokenBreakdown
                label={locale === 'tr' ? 'Araca göre token' : 'Tokens by tool'}
                rows={stats.tokens.tools.map((tool) => ({
                  name: t.tools[tool.key],
                  value: formatCount(tool.tokens, locale),
                }))}
              >
                <span className={styles.metricValue}>{formatCount(stats.tokens.total, locale)}</span>
                <span className={styles.metricLabel}>{t.tokens}</span>
              </TokenBreakdown>
            ) : (
              <>
                <span className={styles.metricValue}>{formatCount(stats.tokens.total, locale)}</span>
                <span className={styles.metricLabel}>{t.tokens}</span>
              </>
            )}
          </li>
        ) : null}
        <ActivityChart locale={locale} initialActiveAgents={activeAgents} />
        {stats?.reviews != null ? (
          <li className={styles.metricRow} data-metric="reviews">
            <span className={styles.metricValue}>{formatCount(stats.reviews, locale)}</span>
            <span className={styles.metricLabel}>{t.reviews}</span>
          </li>
        ) : null}
        {stats?.mergedPrs != null ? (
          <li className={styles.metricRow} data-metric="merged-prs">
            <span className={styles.metricValue}>{formatCount(stats.mergedPrs, locale)}</span>
            <span className={styles.metricLabel}>{t.mergedPrs}</span>
          </li>
        ) : null}
        {stats?.deploys != null ? (
          <li className={styles.metricRow} data-metric="deploys">
            <span className={styles.metricValue}>{formatCount(stats.deploys, locale)}</span>
            <span className={styles.metricLabel}>{t.deploys}</span>
          </li>
        ) : null}
      </ul>
      {!stats ? (
        <p className={styles.note}>
          {locale === 'tr' ? 'Kullanım kaydı şu an yok.' : 'Usage records are unavailable.'}{' '}
          <a className={styles.textlink} href={retryHref}>
            {locale === 'tr' ? 'Yeniden dene' : 'Try again'}
          </a>
        </p>
      ) : null}
    </section>
  )
}

function Source({ locale }: { locale: Locale }) {
  const copy = kvittoTool.copy[locale]
  return (
    <section className={`${styles.section} ${styles.source}`} aria-labelledby="source-title">
      <h2 id="source-title" className={styles.sourceHead}>
        <a
          className={styles.sourceLink}
          href={kvittoTool.repo}
          target="_blank"
          rel="noopener noreferrer"
        >
          {kvittoTool.sourceLabel}
          <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}>{copy.newTab}</span>
        </a>
      </h2>
      <p className={styles.note}>{copy.homeNote}</p>
    </section>
  )
}

function Tool({ locale }: { locale: Locale }) {
  const copy = agentTool.copy[locale]
  return (
    <section className={`${styles.section} ${styles.tool}`} aria-labelledby="tool-title">
      <div className={styles.toolHead}>
        <h2 id="tool-title" className={styles.asideTitle}>
          {agentTool.name}
        </h2>
        <StatusBadge status="building" label={agentTool.betaLabel} />
      </div>
      <p className={styles.note}>{copy.homeSentence}</p>
      <Link className={styles.toolLink} href={localizePath(locale, agentTool.path)}>
        <ToolScreen screen="lessons" variant="crop" alt="" sizes="(max-width: 699px) 100vw, 240px" />
        <span className={`${styles.textlink} ${styles.toolLinkText}`}>
          {copy.homeLink} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </section>
  )
}

function Quality({ locale }: { locale: Locale }) {
  return (
    <section className={`${styles.section} ${styles.quality}`} aria-labelledby="quality-title">
      <h2 id="quality-title" className={styles.asideTitle}>
        {tx(locale, engineeringQuality.title)}
      </h2>
      <ol className={styles.qualityChain}>
        {engineeringQuality.steps.map((step) => (
          <li key={step.title.en} className={styles.qualityStep}>
            <strong className={styles.qualityStepTitle}>{tx(locale, step.title)}</strong>
            <p className={styles.qualityStepBody}>{tx(locale, step.body)}</p>
          </li>
        ))}
      </ol>
      <Link className={styles.textlink} href={localizePath(locale, '/cv')}>
        {tx(locale, engineeringQuality.linkLabel)} <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}

function PostRows({ locale, posts }: { locale: Locale; posts: Post[] }) {
  return (
    <>
      {posts.map((post) => (
        <Link key={post.slug} className={styles.entry} href={localizePath(locale, `/writing/${post.slug}`)}>
          <span className={styles.info}>
            <strong className={styles.entryTitle} lang={post.language}>
              <bdi>{post.title}</bdi>
            </strong>
            {post.summary ? (
              <small className={`${styles.note} ${styles.entrySummary}`} lang={post.language}>
                <bdi>{post.summary}</bdi>
              </small>
            ) : null}
          </span>
          <span className={`${styles.note} ${styles.entryMeta}`}>
            {post.category ? <span>{getCategoryLabel(post.category, locale)}</span> : null}{' '}
            {getLanguageLabel(post, locale)} {formatDate(post.date, locale, { month: 'short', day: 'numeric' })}
          </span>
        </Link>
      ))}
    </>
  )
}

export function HomeCareer({
  locale,
  stats,
  activeAgents,
  projects,
  writing,
  investing,
  writingFailed,
}: {
  locale: Locale
  stats: AgentStats | null
  activeAgents: ActiveAgentsSample | null
  projects: Project[]
  writing: Post[]
  investing: Post[]
  writingFailed: boolean
}) {
  const { newsletter } = getDictionary(locale)
  const retry = localizePath(locale, '/')
  const photo = photos[0]
  const receiptImage = locale === 'tr' ? receiptsTr : receiptsEn
  const items = homeProjects.flatMap((item) => {
    if (item.slug === 'kvitto') {
      return [{ ...item, name: kvittoTool.name, href: localizePath(locale, kvittoTool.path) }]
    }
    const project = projects.find((entry) => entry.slug === item.slug)
    return project ? [{ ...item, name: project.name, href: localizePath(locale, `/projects/${item.slug}`) }] : []
  })

  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="home" />
      <CareerFrame
        slots={{
          writing: (
            <section className={`${styles.section} ${styles.writing}`} aria-labelledby="writing-title">
              <h2 id="writing-title" className={styles.sub}>
                {getDictionary(locale).writing.title}
              </h2>
              {writingFailed ? (
                <p className={styles.note}>
                  {getDictionary(locale).writing.unavailable}{' '}
                  <a className={styles.textlink} href={retry}>
                    {getDictionary(locale).writing.retry}
                  </a>
                </p>
              ) : writing.length > 0 ? (
                <PostRows locale={locale} posts={writing} />
              ) : (
                <p className={styles.note}>{locale === 'tr' ? 'Henüz yayımlanmış yazı yok.' : 'No published writing yet.'}</p>
              )}
              <Link className={styles.textlink} href={localizePath(locale, '/writing')}>
                {locale === 'tr' ? 'Tüm yazılar' : 'All writing'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          investing: (
            <section className={`${styles.section} ${styles.investing}`} aria-labelledby="investing-title">
              <h2 id="investing-title" className={styles.sub}>
                {locale === 'tr' ? 'Yatırım notları' : 'Investing notes'}
              </h2>
              {writingFailed ? (
                <p className={styles.note}>
                  {getDictionary(locale).investing.unavailable}{' '}
                  <a className={styles.textlink} href={retry}>
                    {getDictionary(locale).investing.retry}
                  </a>
                </p>
              ) : investing.length > 0 ? (
                <PostRows locale={locale} posts={investing} />
              ) : (
                <p className={styles.note}>
                  {locale === 'tr' ? 'Henüz yayımlanmış yatırım notu yok.' : 'No published investing notes yet.'}
                </p>
              )}
              <Link className={styles.textlink} href={localizePath(locale, '/investing')}>
                {locale === 'tr' ? 'Yatırım sayfası' : 'Investing page'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          projects: (
            <section className={`${styles.section} ${styles.projects}`} aria-labelledby="projects-title">
              <h2 id="projects-title" className={styles.sub}>
                {locale === 'tr' ? 'Projeler' : 'Projects'}
              </h2>
              <div className={styles.projectList}>
                {items.map((item) => (
                  <Link
                    key={item.slug}
                    className={styles.projectRow}
                    data-home-project={item.slug}
                    href={item.href}
                  >
                    <Image
                      className={styles.projectIcon}
                      src={item.icon}
                      alt=""
                      width={36}
                      height={36}
                      sizes="36px"
                    />
                    <span className={styles.info}>
                      <strong className={styles.entryTitle}>
                        {item.name}
                        {item.slug === 'kvitto' ? (
                          <span className={styles.sourceMark}>{kvittoTool.sourceLabel}</span>
                        ) : null}
                      </strong>
                      <small className={`${styles.note} ${styles.entrySummary}`}>{tx(locale, item.blurb)}</small>
                    </span>
                    <span className={styles.projectArrow} aria-hidden="true">
                      →
                    </span>
                  </Link>
                ))}
              </div>
              <Link className={styles.textlink} href={localizePath(locale, '/projects')}>
                {locale === 'tr' ? 'Tüm projeler' : 'All projects'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          career: (
            <section className={`${styles.section} ${styles.shortCareer}`}>
              <h2>{locale === 'tr' ? 'Kariyer' : 'Career'}</h2>
              <p>{tx(locale, careerBlurb)}</p>
              <Link className={styles.textlink} href={localizePath(locale, '/cv')}>
                {locale === 'tr' ? 'Deneyimlerimin tamamı' : 'Full experience'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          usage: <Usage locale={locale} stats={stats} activeAgents={activeAgents} retryHref={retry} />,
          source: <Source locale={locale} />,
          tool: <Tool locale={locale} />,
          quality: <Quality locale={locale} />,
          newsletter: (
            <section className={`${styles.section} ${styles.newsletter}`}>
              <NewsletterClipping locale={locale} t={newsletter} stacked />
            </section>
          ),
          apps: (
            <section className={`${styles.section} ${styles.apps}`} aria-label={locale === 'tr' ? 'Uygulamalar' : 'Apps'}>
              <AppLaunchCard
                locale={locale}
                href="https://app.galatafinance.com"
                name="Galata Finance"
                platform={locale === 'tr' ? 'Web uygulaması' : 'Web app'}
                image={galataShot}
                variant="galata"
              />
              <AppLaunchCard
                locale={locale}
                href="https://apps.apple.com/app/id6816905001"
                name="Receipts"
                platform="App Store"
                image={receiptImage}
                variant="receipts"
              />
            </section>
          ),
          photos: photo ? (
            <section className={`${styles.section} ${styles.photos}`}>
              <Link className={styles.photo} href={localizePath(locale, '/photos')}>
                <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes="240px" />
                <span>
                  {locale === 'tr' ? 'Fotoğraflarım' : 'My photos'} <span aria-hidden="true">↗</span>
                </span>
              </Link>
            </section>
          ) : null,
        }}
      />
      <CareerContact locale={locale} mode="home" />
    </div>
  )
}

export function CvDocument({ locale }: { locale: Locale }) {
  const headings = labels[locale]
  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="cv" />
      <div className={styles.cvgrid}>
        <article className={styles.cvMain}>
          <section className={`${styles.section} ${styles.summary}`}>
            <p>{tx(locale, summary)}</p>
          </section>
          <section className={`${styles.section} ${styles.aiWork}`}>
            <h2>{headings.selectedAi} · {hirooRole.org}</h2>
            <p className={styles.note}>{hirooRole.role} · {tx(locale, hirooRole.period)}</p>
            {aiProjects.map((project) => (
              <div key={project.name}>
                <h3>{project.name} <span>· {tx(locale, project.scope)}</span></h3>
                <p>{tx(locale, project.text)}</p>
                <p>
                  <Link className={styles.textlink} href={localizePath(locale, `/cases/${project.caseSlug}`)}>
                    {locale === 'tr'
                      ? `${project.name} vaka çalışmasını oku`
                      : `Read the ${project.name} case study`}
                  </Link>
                </p>
              </div>
            ))}
          </section>
          <section className={styles.section}>
            <h2>{headings.priorExperience}</h2>
            {priorJobs.map((job) => (
              <div className={styles.job} key={job.org}>
                <small className={styles.note}>{tx(locale, job.period)}</small>
                <div>
                  <h3>{job.org}</h3>
                  <p className={styles.jobRole}>{job.role}</p>
                  {job.bullets && (
                    <ul>
                      {job.bullets[locale].map((bullet) => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </section>
          <section className={styles.section}>
            <h2>{headings.skills}</h2>
            <dl className={styles.skillList}>
              {skills.map(({ label, items }) => (
                <div key={label.en}>
                  <dt>{tx(locale, label)}</dt>
                  <dd>{items.join(' · ')}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={styles.section}>
            <h2>{headings.education}</h2>
            <div className={styles.job}>
              <small className={styles.note}>{education.period}</small>
              <div>
                <h3>{tx(locale, education.org)}</h3>
                <p>{tx(locale, education.program)}</p>
              </div>
            </div>
          </section>
        </article>
        <aside className={styles.cvSide}>
          <section className={`${styles.section} ${styles.downloads}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'CV’yi indir' : 'Download CV'}</h2>
            <div className={styles.pdf}>
              <a className={styles.button} href={pdfFiles.tr} download>
                TR · PDF
              </a>
              <a className={styles.button} href={pdfFiles.en} download>
                EN · PDF
              </a>
            </div>
          </section>
          <section className={`${styles.section} ${styles.refs}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Bağlantılar' : 'Links'}</h2>
            {[
              { label: person.portfolio.label, href: person.portfolio.href[locale] },
              { label: person.email, href: mail() },
              ...person.links,
            ].map((link) => (
              <a key={link.href} className={styles.item} href={link.href} target="_blank" rel="noopener noreferrer">
                <span>{link.label}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </section>
        </aside>
      </div>
      <CareerContact locale={locale} mode="cv" />
    </div>
  )
}
