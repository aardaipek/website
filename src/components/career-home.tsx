import Image from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { AgentStats } from '@/lib/agent-metrics'
import { FRESH_FOR, type Activity } from '@/lib/agent-activity'
import { formatCount } from '@/lib/format-count'
import { formatDate } from '@/lib/format'
import { getLanguageLabel, type Post } from '@/lib/writing'
import type { Project } from '@/lib/projects'
import {
  availability,
  careerBlurb,
  education,
  homeProjects,
  jobs,
  pdfFiles,
  person,
  proxyTests,
  quoteBenchmark,
  technologies,
  tx,
} from '@/lib/career'
import { meetingHref } from '@/lib/meeting'
import { photos } from '@/lib/photos'
import { ActivityChart } from './activity-chart'
import { CareerFrame } from './career-frame'
import { NewsletterClipping } from './newsletter-clipping'
import styles from '@/app/[locale]/career.module.css'
import galataShot from '../../public/projects/galata-finance-dashboard.webp'
import placeTimerIcon from '../../public/projects/place-timer-icon.webp'
import shopthreadIcon from '../../public/projects/shopthread-icon.webp'

const tones: Record<string, string> = {
  claude: 'var(--accent)',
  codex: 'var(--ink)',
  antigravity: '#818b93',
  cursor: '#999063',
}

const thumbs = {
  shopthread: shopthreadIcon,
  'place-timer': placeTimerIcon,
  'galata-finance': galataShot,
} as const

function mail() {
  return `mailto:${person.email}`
}

export function Profile({ locale, mode }: { locale: Locale; mode: 'home' | 'cv' }) {
  const home = mode === 'home'
  return (
    <div className={styles.profile}>
      <Image
        className={styles.face}
        src="/arda.jpg"
        alt={person.name}
        width={96}
        height={96}
        priority
      />
      <div className={styles.identity}>
        <h1 id="page-title" tabIndex={-1}>
          <bdi>{person.name}</bdi>
        </h1>
        <p className={styles.role}>{person.title}</p>
        <div className={styles.meta}>
          <span className={styles.status}>{tx(locale, availability)}</span>
          <span>{person.location}</span>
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

export function CareerContact({ locale }: { locale: Locale }) {
  const meeting = meetingHref()
  return (
    <div className={styles.pageFoot}>
      <div>
        <strong>{locale === 'tr' ? 'İletişim' : 'Contact'}</strong>
        <div className={styles.links}>
          <a href={mail()}>{locale === 'tr' ? 'E-posta' : 'Email'}</a>
          {person.links.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.name} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
      <div>
        <a className={styles.textlink} href={meeting.href} {...(meeting.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {meeting.external
            ? locale === 'tr'
              ? 'Görüşme planla'
              : 'Schedule a meeting'
            : locale === 'tr'
              ? 'E-posta ile ulaş'
              : 'Reach out by email'}
        </a>
        <p className={styles.note}>
          {meeting.external
            ? locale === 'tr'
              ? 'Takvim bağlantısı yeni sekmede açılır.'
              : 'The calendar link opens in a new tab.'
            : locale === 'tr'
              ? 'Randevu bağlantısı yok. Şimdilik e-postayla ulaşabilirsiniz.'
              : 'There is no booking link yet. For now, please reach out by email.'}
        </p>
      </div>
    </div>
  )
}

function QuoteSection({ locale, receiptsHref }: { locale: Locale; receiptsHref: string }) {
  const marks = Array.from({ length: quoteBenchmark.total }, (_, index) => index >= quoteBenchmark.matched)
  return (
    <section className={`${styles.section} ${styles.receipts}`}>
      <div className={styles.kicker}>
        <span className={styles.mark}>{tx(locale, quoteBenchmark.kicker)}</span>
        <span>{tx(locale, quoteBenchmark.measured)}</span>
      </div>
      <h2 className={styles.headline}>{tx(locale, quoteBenchmark.headline)}</h2>
      <p>{tx(locale, quoteBenchmark.lead)}</p>
      <div className={styles.measure}>
        <b className={styles.number}>
          {quoteBenchmark.matched} / {quoteBenchmark.total}
        </b>
        <div className={styles.ticks} aria-hidden="true">
          {marks.map((miss, index) => (
            <i key={index} className={miss ? styles.miss : undefined} />
          ))}
        </div>
        <div className={styles.legend}>
          <span>{tx(locale, quoteBenchmark.matches)}</span>
          <span>{tx(locale, quoteBenchmark.misses)}</span>
        </div>
      </div>
      <p className={styles.note}>{tx(locale, quoteBenchmark.sample)}</p>
      <div className={styles.fold}>
        <details>
          <summary>{tx(locale, quoteBenchmark.methodTitle)}</summary>
          {quoteBenchmark.method.map((paragraph) => (
            <p key={paragraph.en}>{tx(locale, paragraph)}</p>
          ))}
        </details>
        <Link className={styles.textlink} href={receiptsHref}>
          {locale === 'tr' ? 'Projeye git' : 'View project'} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  )
}

function ProjectList({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const rows = homeProjects.flatMap((item) => {
    const project = projects.find((entry) => entry.slug === item.slug)
    return project ? [{ ...item, name: project.name }] : []
  })
  if (rows.length === 0) return null
  return (
    <section className={`${styles.section} ${styles.projects}`}>
      <h2 className={styles.sub}>{locale === 'tr' ? 'Seçili projeler' : 'Selected projects'}</h2>
      {rows.map((row) => (
        <Link key={row.slug} className={styles.item} href={localizePath(locale, `/projects/${row.slug}`)}>
          <Image className={styles.thumb} src={thumbs[row.slug as keyof typeof thumbs]} alt="" width={38} height={38} />
          <span className={styles.info}>
            <strong>{row.name}</strong>
            <small className={styles.note}>{tx(locale, row.blurb)}</small>
          </span>
          <span className={styles.out} aria-hidden="true">↗</span>
        </Link>
      ))}
    </section>
  )
}

function formatUtcDay(day: string, locale: Locale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  if (!match) return day
  return new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
}

function usageUpdated(locale: Locale, sampledAt: number | null): string {
  const unknown = locale === 'tr' ? 'Son güncelleme bilinmiyor.' : 'Last update unknown.'
  if (sampledAt === null || !Number.isFinite(sampledAt) || sampledAt > Date.now()) return unknown
  const when = new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    timeZone: 'Europe/Istanbul',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZoneName: 'short',
  }).format(sampledAt)
  if (Date.now() - sampledAt > FRESH_FOR) {
    return locale === 'tr'
      ? `Son güncelleme ${when}. Bu kayıt güncel değil.`
      : `Last update ${when}. This record is not current.`
  }
  return locale === 'tr' ? `Son güncelleme ${when}.` : `Last update ${when}.`
}

function Usage({
  locale,
  stats,
  retryHref,
}: {
  locale: Locale
  stats: AgentStats | null
  retryHref: string
}) {
  const t = getDictionary(locale).stats
  const windowEnd = formatUtcDay(stats?.windowDay ?? '', locale)
  return (
    <section className={`${styles.section} ${styles.usage}`} aria-labelledby="usage-title">
      <h2 id="usage-title" className={styles.asideTitle}>
        {locale === 'tr' ? 'Yapay zekâ kullanımı' : 'AI usage'}
      </h2>
      {stats ? (
        <>
          <p className={styles.note}>
            {locale === 'tr'
              ? `${windowEnd} UTC’de biten 30 gün. Değerler yuvarlanır. Görev kalitesi değildir.`
              : `30 UTC days ending ${windowEnd}. Figures are rounded. This is not a quality score.`}
          </p>
          <p className={styles.note}>{usageUpdated(locale, stats.sampledAt)}</p>
          {stats.tokens ? (
            <>
              <b className={styles.number}>
                {formatCount(stats.tokens.total, locale)} <span className={styles.unit}>{t.tokens}</span>
              </b>
              <div className={styles.bar} aria-hidden="true">
                {stats.tokens.tools.map((tool) => (
                  <i
                    key={tool.key}
                    style={{
                      ['--tone' as string]: tones[tool.key],
                      ['--value' as string]: String(tool.tokens),
                    }}
                  />
                ))}
              </div>
              <dl className={styles.rows}>
                {stats.tokens.tools.map((tool) => (
                  <div key={tool.key}>
                    <dt>
                      <i style={{ ['--tone' as string]: tones[tool.key] }} />
                      {t.tools[tool.key]}
                    </dt>
                    <dd>{formatCount(tool.tokens, locale)}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className={styles.note}>
              {locale === 'tr' ? 'Bu pencerede token toplamı yok.' : 'No token total in this window.'}
            </p>
          )}
          <dl className={styles.totals}>
            {stats.reviews !== null ? (
              <div>
                <dt>{t.reviews}</dt>
                <dd>{formatCount(stats.reviews, locale)}</dd>
              </div>
            ) : null}
            {stats.mergedPrs !== null ? (
              <div>
                <dt>{t.mergedPrs}</dt>
                <dd>{formatCount(stats.mergedPrs, locale)}</dd>
              </div>
            ) : null}
            {stats.deploys !== null ? (
              <div>
                <dt>{t.deploys}</dt>
                <dd>{formatCount(stats.deploys, locale)}</dd>
              </div>
            ) : null}
          </dl>
          <details>
            <summary>{locale === 'tr' ? 'Kaynaklar' : 'Sources'}</summary>
            <p>
              {locale === 'tr'
                ? 'Token sayıları T3, yerel Claude Code ve Codex oturumlarından gelir. PR’lar kişisel GitHub hesabındaki repolarla sınırlıdır. Vercel ve Railway dağıtımları tüm ortam ve sonuçları içerir; başarı oranı üretilmez. Aynı inceleme iki kaynakta sayılmış olabilir.'
                : 'Token counts come from T3 and local Claude Code and Codex sessions. PRs cover repositories on my personal GitHub account. Vercel and Railway deployments include every environment and outcome; no success rate is calculated. A review may be counted by two sources.'}
            </p>
          </details>
        </>
      ) : (
        <p className={styles.note}>
          {locale === 'tr' ? 'Kullanım kaydı şu an yok.' : 'Usage records are unavailable.'}{' '}
          <a className={styles.textlink} href={retryHref}>
            {locale === 'tr' ? 'Yeniden dene' : 'Try again'}
          </a>
        </p>
      )}
    </section>
  )
}

export function HomeCareer({
  locale,
  stats,
  activity,
  projects,
  posts,
}: {
  locale: Locale
  stats: AgentStats | null
  activity: Activity | null
  projects: Project[]
  posts: Post[]
}) {
  const { home: t, projects: pt, newsletter } = getDictionary(locale)
  const retry = localizePath(locale, '/')
  const galata = projects.find((project) => project.slug === 'galata-finance' && project.status === 'live')
  const galataWeb = galata?.links?.find((link) => link.kind === 'webApp')?.href
  const photo = photos[0]
  const processes =
    stats?.running !== null && stats?.running !== undefined && stats.sampledAt !== null
      ? { count: stats.running, at: stats.sampledAt }
      : null

  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="home" />
      <CareerFrame
        slots={{
          receipts: (
            <QuoteSection locale={locale} receiptsHref={localizePath(locale, '/projects/receipts')} />
          ),
          projects: <ProjectList locale={locale} projects={projects} />,
          career: (
            <section className={`${styles.section} ${styles.shortCareer}`}>
              <h2>{locale === 'tr' ? 'Kariyer' : 'Career'}</h2>
              <p>{tx(locale, careerBlurb)}</p>
              <Link className={styles.textlink} href={localizePath(locale, '/cv')}>
                {locale === 'tr' ? 'Deneyimlerimin tamamı' : 'Full experience'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          writing: (
            <section className={`${styles.section} ${styles.writing}`} id="writing">
              <h2 className={styles.sub}>{getDictionary(locale).writing.title}</h2>
              {posts.map((post) => (
                <Link key={post.slug} className={styles.item} href={localizePath(locale, `/writing/${post.slug}`)}>
                  <span className={styles.info}>
                    <strong lang={post.language}>{post.title}</strong>
                    {post.summary ? (
                      <small className={styles.note} lang={post.language}>
                        {post.summary}
                      </small>
                    ) : null}
                  </span>
                  <span className={styles.note}>
                    {getLanguageLabel(post, locale)} {formatDate(post.date, locale, { month: 'short', day: 'numeric' })}
                  </span>
                </Link>
              ))}
              <Link className={styles.item} href={localizePath(locale, '/writing')}>
                <span>{locale === 'tr' ? 'Yazı arşivi' : 'Writing archive'}</span>
                <span aria-hidden="true">↗</span>
              </Link>
              <Link className={styles.item} href={localizePath(locale, '/investing')}>
                <span>{t.investmentJournal}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </section>
          ),
          usage: <Usage locale={locale} stats={stats} retryHref={retry} />,
          runs: (
            <ActivityChart locale={locale} activity={activity} processes={processes} retryHref={retry} />
          ),
          quality: (
            <section className={`${styles.section} ${styles.quality}`} id="quality">
              <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Mühendislik kalitesi' : 'Engineering quality'}</h2>
              <p className={styles.note}>
                Receipts · {tx(locale, proxyTests.scope)} · {tx(locale, proxyTests.measured)}
              </p>
              <b className={styles.number}>
                {proxyTests.passed} <span className={styles.unit}>{tx(locale, proxyTests.unit)}</span>
              </b>
              <p className={styles.note}>{tx(locale, proxyTests.detail)}</p>
              <details>
                <summary>{tx(locale, proxyTests.coverageTitle)}</summary>
                <p>{tx(locale, proxyTests.coverage)}</p>
              </details>
            </section>
          ),
          galata:
            galata && galataWeb ? (
              <section className={`${styles.section} ${styles.galataSlot}`}>
                <a className={styles.galata} href={galataWeb}>
                  <Image src={galataShot} alt="" sizes="240px" />
                  <span className={styles.sample}>{t.sampleData}</span>
                  <span className={styles.live}>{pt.status[galata.status]}</span>
                  <span>
                    <span className={styles.galataName}>{galata.name}</span>
                    <small>{pt.links.webApp}</small>
                  </span>
                  <span aria-hidden="true">↗</span>
                </a>
              </section>
            ) : null,
          newsletter: (
            <section className={`${styles.section} ${styles.newsletter}`}>
              <NewsletterClipping locale={locale} t={newsletter} />
            </section>
          ),
          photos: photo ? (
            <section className={`${styles.section} ${styles.photos}`}>
              <Link className={styles.photo} href={localizePath(locale, '/photos')}>
                <Image
                  src={photo.src}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  sizes="240px"
                />
                <span>
                  {locale === 'tr' ? 'Fotoğraflarım' : 'My photos'} <span aria-hidden="true">↗</span>
                </span>
              </Link>
            </section>
          ) : null,
        }}
      />
      <CareerContact locale={locale} />
    </div>
  )
}

export function CvDocument({ locale, projects }: { locale: Locale; projects: Project[] }) {
  const featured = ['receipts', 'shopthread']
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is Project => Boolean(project))
  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="cv" />
      <div className={styles.cvgrid}>
        <article className={styles.cvMain}>
          <section className={`${styles.section} ${styles.experience}`}>
            <h2>{locale === 'tr' ? 'Deneyim' : 'Experience'}</h2>
            {jobs.map((job) => (
              <div className={styles.job} key={job.org.en}>
                <small className={styles.note}>{tx(locale, job.period)}</small>
                <div>
                  <h3>{tx(locale, job.org)}</h3>
                  <p className={styles.jobRole}>{job.role}</p>
                  {job.body ? <p>{tx(locale, job.body)}</p> : null}
                </div>
              </div>
            ))}
          </section>
          <section className={`${styles.section} ${styles.education}`}>
            <h2>{locale === 'tr' ? 'Eğitim' : 'Education'}</h2>
            <div className={styles.job}>
              <small className={styles.note}>{education.period}</small>
              <div>
                <h3>{tx(locale, education.org)}</h3>
                <p>{tx(locale, education.program)}</p>
              </div>
            </div>
          </section>
          {featured.length > 0 ? (
            <section className={`${styles.section} ${styles.cvProjects}`}>
              <h2>{locale === 'tr' ? 'Seçili projeler' : 'Selected projects'}</h2>
              {featured.map((project) => (
                <Link key={project.slug} className={styles.item} href={localizePath(locale, `/projects/${project.slug}`)}>
                  <span>{project.name}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </section>
          ) : null}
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
            <p className={styles.note}>
              {locale === 'tr'
                ? 'İki dosya da bu sayfadaki doğrulanmış metindir. Telefon numarası yoktur.'
                : 'Both files use the verified text on this page. No phone number is included.'}
            </p>
          </section>
          <section className={`${styles.section} ${styles.tech}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Teknolojiler' : 'Technologies'}</h2>
            <p>{technologies}</p>
          </section>
          <section className={`${styles.section} ${styles.refs}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Kaynaklar' : 'References'}</h2>
            <a className={styles.item} href="https://hiroostudio.app">
              Hiroo Studio <span aria-hidden="true">↗</span>
            </a>
            <a className={styles.item} href="https://github.com/aardaipek">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </section>
        </aside>
      </div>
      <CareerContact locale={locale} />
    </div>
  )
}
