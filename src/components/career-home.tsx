import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import type { Locale } from '@/i18n/config'
import { localizePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { AgentStats } from '@/lib/agent-metrics'
import { FRESH_FOR, type ActiveAgentsSample } from '@/lib/agent-activity'
import { formatCount } from '@/lib/format-count'
import { formatDate } from '@/lib/format'
import { getCategoryLabel, getLanguageLabel, type Post } from '@/lib/writing'
import type { Project } from '@/lib/projects'
import {
  availability,
  careerBlurb,
  education,
  jobs,
  pdfFiles,
  person,
  summary,
  technologies,
  tx,
} from '@/lib/career'
import { meetingHref } from '@/lib/meeting'
import { photos } from '@/lib/photos'
import { ActivityChart } from './activity-chart'
import { AppLaunchCard } from './app-launch-card'
import { CareerFrame } from './career-frame'
import { NewsletterClipping } from './newsletter-clipping'
import styles from '@/app/[locale]/career.module.css'
import galataShot from '../../public/projects/galata-finance-dashboard.webp'
import receiptsEn from '../../public/projects/receipts-en.webp'
import receiptsTr from '../../public/projects/receipts-tr.webp'

const tones: Record<string, string> = {
  claude: 'var(--accent)',
  codex: 'var(--ink)',
  antigravity: '#818b93',
  cursor: '#999063',
}

const showcase: {
  slug: 'galata-finance' | 'receipts'
  blurb: { tr: string; en: string }
  platforms: string
}[] = [
  {
    slug: 'galata-finance',
    blurb: { tr: 'Portföy ve kişisel finans takibi', en: 'Portfolio and personal finance tracking' },
    platforms: 'Web · iOS',
  },
  {
    slug: 'receipts',
    blurb: { tr: 'WhatsApp sohbetini paylaşılabilir bir fişe çevirir', en: 'Turns a WhatsApp chat into a receipt you can share' },
    platforms: 'iOS',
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

function usageUpdated(locale: Locale, sampledAt: number | null): string | null {
  if (sampledAt === null || !Number.isFinite(sampledAt)) return null
  if (sampledAt > Date.now() || Date.now() - sampledAt > FRESH_FOR) {
    const when =
      sampledAt > Date.now()
        ? null
        : new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-GB', {
            timeZone: 'Europe/Istanbul',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
            timeZoneName: 'short',
          }).format(sampledAt)
    if (!when) return locale === 'tr' ? 'Son güncelleme bilinmiyor.' : 'Last update unknown.'
    return locale === 'tr' ? `Son güncelleme ${when}. Bu kayıt güncel değil.` : `Last update ${when}. This record is not current.`
  }
  return null
}

function Usage({ locale, stats, retryHref }: { locale: Locale; stats: AgentStats | null; retryHref: string }) {
  const t = getDictionary(locale).stats
  const stale = usageUpdated(locale, stats?.sampledAt ?? null)
  return (
    <section className={`${styles.section} ${styles.usage}`} aria-labelledby="usage-title">
      <h2 id="usage-title" className={styles.asideTitle}>
        {locale === 'tr' ? 'Yapay zekâ kullanımı' : 'AI usage'}
      </h2>
      <p className={styles.note}>{t.period}</p>
      {stats?.tokens ? (
        <>
          {stale ? <p className={styles.note}>{stale}</p> : null}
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
          {locale === 'tr' ? 'Kullanım kaydı şu an yok.' : 'Usage records are unavailable.'}{' '}
          <a className={styles.textlink} href={retryHref}>
            {locale === 'tr' ? 'Yeniden dene' : 'Try again'}
          </a>
        </p>
      )}
    </section>
  )
}

function Quality({ locale, stats, retryHref }: { locale: Locale; stats: AgentStats | null; retryHref: string }) {
  const rows = [
    stats?.reviews != null ? { label: locale === 'tr' ? 'İnceleme' : 'Reviews', value: stats.reviews } : null,
    stats?.mergedPrs != null ? { label: locale === 'tr' ? 'Birleşen PR' : 'Merged PRs', value: stats.mergedPrs } : null,
    stats?.deploys != null ? { label: locale === 'tr' ? 'Dağıtım' : 'Deploys', value: stats.deploys } : null,
  ].filter((row): row is { label: string; value: number } => row !== null)
  return (
    <section className={`${styles.section} ${styles.quality}`} aria-labelledby="quality-title">
      <h2 id="quality-title" className={styles.asideTitle}>
        {locale === 'tr' ? 'Mühendislik kalitesi' : 'Engineering quality'}
      </h2>
      <p className={styles.note}>{locale === 'tr' ? 'Stüdyo geneli · Son 30 gün' : 'Studio-wide · Last 30 days'}</p>
      {rows.length > 0 ? (
        <dl className={styles.totals}>
          {rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{formatCount(row.value, locale)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className={styles.note}>
          {locale === 'tr' ? 'Stüdyo geneli ölçüm şu an yok.' : 'Studio-wide measurements are unavailable.'}{' '}
          <a className={styles.textlink} href={retryHref}>
            {locale === 'tr' ? 'Yeniden dene' : 'Try again'}
          </a>
        </p>
      )}
      <p className={styles.sources}>
        <span>GitHub · Vercel · Railway · T3/Claude</span>
      </p>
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

function stageImage(slug: string, locale: Locale): StaticImageData {
  if (slug === 'receipts') return locale === 'tr' ? receiptsTr : receiptsEn
  return galataShot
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
  const cards = showcase.flatMap((item) => {
    const project = projects.find((entry) => entry.slug === item.slug)
    return project ? [{ ...item, name: project.name }] : []
  })

  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="home" />
      <CareerFrame
        slots={{
          showcase: (
            <section className={`${styles.section} ${styles.showcase}`} aria-labelledby="projects-title">
              <h2 id="projects-title" className={styles.sub}>
                {locale === 'tr' ? 'Projeler' : 'Projects'}
              </h2>
              <div className={styles.showcaseGrid}>
                {cards.map((card) => (
                  <Link key={card.slug} className={styles.showcaseCard} href={localizePath(locale, `/projects/${card.slug}`)}>
                    <span
                      className={`${styles.stage} ${card.slug === 'galata-finance' ? styles.stageGalata : styles.stageReceipts}`}
                    >
                      <Image
                        className={card.slug === 'receipts' ? styles.receiptShot : styles.galataShot}
                        src={stageImage(card.slug, locale)}
                        alt=""
                        sizes="(min-width: 1120px) 280px, 100vw"
                      />
                      {card.slug === 'galata-finance' ? <span className={styles.galataLine} aria-hidden="true" /> : null}
                    </span>
                    <span className={styles.showcaseName}>{card.name}</span>
                    <span className={styles.note}>{tx(locale, card.blurb)}</span>
                    <span className={styles.showcaseFoot}>
                      <span>{card.platforms}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                ))}
              </div>
              <Link className={styles.textlink} href={localizePath(locale, '/projects')}>
                {locale === 'tr' ? 'Tüm projeler' : 'All projects'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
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
          career: (
            <section className={`${styles.section} ${styles.shortCareer}`}>
              <h2>{locale === 'tr' ? 'Kariyer' : 'Career'}</h2>
              <p>{tx(locale, careerBlurb)}</p>
              <Link className={styles.textlink} href={localizePath(locale, '/cv')}>
                {locale === 'tr' ? 'Deneyimlerimin tamamı' : 'Full experience'} <span aria-hidden="true">→</span>
              </Link>
            </section>
          ),
          usage: <Usage locale={locale} stats={stats} retryHref={retry} />,
          runs: <ActivityChart locale={locale} initialActiveAgents={activeAgents} />,
          quality: <Quality locale={locale} stats={stats} retryHref={retry} />,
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
      <CareerContact locale={locale} />
    </div>
  )
}

export function CvDocument({ locale }: { locale: Locale }) {
  return (
    <div className={styles.career}>
      <Profile locale={locale} mode="cv" />
      <div className={styles.cvgrid}>
        <article className={styles.cvMain}>
          <section className={`${styles.section} ${styles.summary}`}>
            <h2>{locale === 'tr' ? 'Profil' : 'Profile'}</h2>
            <p>{tx(locale, summary)}</p>
          </section>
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
                ? 'İki dosya da bu sayfadaki doğrulanmış metindir. Telefon numarası ve özel adres yoktur.'
                : 'Both files use the verified text on this page. No phone number or private address is included.'}
            </p>
          </section>
          <section className={`${styles.section} ${styles.tech}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Beceriler' : 'Skills'}</h2>
            <p className={styles.note}>{technologies}</p>
          </section>
          <section className={`${styles.section} ${styles.refs}`}>
            <h2 className={styles.asideTitle}>{locale === 'tr' ? 'Bağlantılar' : 'Links'}</h2>
            <a className={styles.item} href="https://hiroostudio.app" target="_blank" rel="noopener noreferrer">
              <span>Hiroo Studio</span>
              <span aria-hidden="true">↗</span>
            </a>
            {person.links.map((link) => (
              <a key={link.href} className={styles.item} href={link.href} target="_blank" rel="noopener noreferrer">
                <span>{link.name}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </section>
        </aside>
      </div>
      <CareerContact locale={locale} />
    </div>
  )
}
