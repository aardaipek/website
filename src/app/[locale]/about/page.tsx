import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Interior, PageTitle } from '@/components/interior-frame'
import { isLocale, localizePath, type Locale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import styles from '../interior.module.css'

type Props = { params: Promise<{ locale: string }> }

/** Cycling pair beside the bike paragraph: riding (3:4) and the bike (4:3), one shared row height. */
function CyclingPhotos({ locale }: { locale: Locale }) {
  const photos = [
    { src: '/photos/bisiklet-surus.jpg', w: 1800, h: 2400, alt: { tr: 'Arda bisiklet sürerken', en: 'Arda riding his bike' } },
    { src: '/photos/bisiklet.jpg', w: 2400, h: 1800, alt: { tr: 'Arda’nın yol bisikleti, deniz kenarında', en: 'Arda’s road bike by the sea' } },
  ]
  return (
    <div className={styles.pair}>
      {photos.map((p) => {
        const ratio = p.w / p.h
        return (
          <div
            key={p.src}
            style={{ flexGrow: ratio, flexBasis: 0, aspectRatio: `${ratio}` }}
            className={styles.pairItem}
          >
            <Image
              src={p.src}
              alt={p.alt[locale]}
              fill
              sizes="(max-width: 699px) 60vw, 280px"
              className="object-cover"
            />
          </div>
        )
      })}
    </div>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { title, description } = getDictionary(locale).about
  return pageMetadata(locale, '/about', { title, description })
}

function Strong({ children }: { children: ReactNode }) {
  return <strong>{children}</strong>
}

function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href}>{children}</Link>
}

function story(locale: Locale) {
  const stack =
    'Node.js, NestJS, PostgreSQL, Redis, BullMQ, RabbitMQ, AWS ECS/EC2'

  if (locale === 'tr') {
    return (
      <>
        <p>
          Ben Arda. İstanbul’da doğup büyüdüm. Yazılıma, insanların gerçekten
          kullandığı şeyler üretme fikrini sevdiğim için girdim. Fabrika yok,
          stok yok &mdash; sadece bir bilgisayar ve bir fikir.
        </p>
        <p>
          Figma tasarımlarını HTML ve CSS’e çevirerek başladım. Sonra Angular’a
          geçtim, birkaç web uygulaması geliştirdim ve kendimi yığının iki
          tarafına da ilgi duyarken buldum &mdash; hem doğru hissettiren
          arayüzler hem de ölçeklenen sistemler kurmak.
        </p>
        <p>
          Farklı büyüklükte şirketlerde çalıştım. Herkesin her işi yaptığı
          küçük ekipler. Koordinasyonun asıl ürün olduğu büyük ekipler. İkisi
          de bana bir şey öğretti. <Strong>PrimeApps</Strong>’te hızlı teslim
          etmeyi öğrendim. <Strong>Martı</Strong>’da milyonlar için ürün
          geliştirmenin ne demek olduğunu gördüm. <Strong>Prisync</Strong>’te
          Senior Software Developer olarak, 2023–Ağustos 2026 arasında,
          rekabetçi fiyat analitiğini besleyen hem backend’i ({stack}) hem de
          frontend’i (React, Vite, Redux) geliştirdim.
        </p>
        <p>
          Bağımsız ürün stüdyom{' '}
          <InlineLink href="https://hiroostudio.app">Hiroo Studio</InlineLink>
          ’yu yürütüyorum. Orada bir <Strong>agentic engineer</Strong> olarak
          çalışıyorum: ürün kararları, mimari ve son kontrol bende; kodun,
          testlerin ve dokümantasyonun büyük kısmını Claude Code ve Codex gibi
          AI ajanları, ortak stüdyo kurallarıyla benimle birlikte yazıyor. Tek
          bir kişinin iOS, macOS ve web ürünlerini tasarlayıp App Store’a kadar
          götürebilmesi bu sayede mümkün oluyor.
        </p>
        <p>
          Ürünlerin çoğu da AI üzerine kurulu: Receipts bir WhatsApp sohbetini
          AI ile analiz edip paylaşılabilir bir fişe çeviriyor, Shopthread ise MCP
          üzerinden Etsy mağazalarını Claude’a bağlıyor. Hepsini{' '}
          <InlineLink href={localizePath(locale, '/projects')}>
            projeler
          </InlineLink>{' '}
          sayfasında bulabilirsin.
        </p>
        <p>
          Ama sadece bir geliştirici değilim. Piyasaları araştırmaya, finans
          okumaya ve kendi portföyümü yönetmeye ciddi zaman ayırıyorum.{' '}
          <em>Zengin Baba Yoksul Baba</em> ile başladı ve hiç çıkmak
          istemediğim bir tavşan deliğine dönüştü. Parayı anlamanın kodu
          anlamak kadar önemli olduğuna inanıyorum &mdash; ikisi de sistem ve
          ikisi de uzun vadeli düşünmeyi ödüllendiriyor.
        </p>
        <p>
          Ekran başında değilsem genelde İstanbul’da bisiklet sürüyorum, F1
          izliyorum ya da evin asıl patronu kedim Luna ile koltuktayım.
        </p>
        <CyclingPhotos locale={locale} />
        <p>
          Bu sitede öğrendiklerimi ve yaptıklarımı yazıyor, kaybetmek
          istemediğim notları tutuyorum.
        </p>
      </>
    )
  }

  return (
    <>
      <p>
        I&apos;m Arda. I was born and raised in Istanbul. I got into software
        because I liked the idea of building things that people actually use.
        No factory, no inventory &mdash; just a laptop and an idea.
      </p>
      <p>
        I started by turning Figma designs into HTML and CSS. Then I moved to
        Angular, built a few web apps, and eventually found myself drawn to
        both sides of the stack &mdash; building interfaces that feel right and
        systems that scale.
      </p>
      <p>
        I&apos;ve worked at companies of different sizes. Small teams where
        everyone does everything. Bigger teams where coordination is the actual
        product. Both taught me something. At <Strong>PrimeApps</Strong>, I
        learned to ship fast. At <Strong>Marti</Strong>, I saw what it takes to
        build for millions. At <Strong>Prisync</Strong>, I was a Senior
        Software Developer from 2023 to August 2026. I built both the backend
        ({stack}) and the frontend (React, Vite, Redux) that powers
        competitive pricing intelligence.
      </p>
      <p>
        I run{' '}
        <InlineLink href="https://hiroostudio.app">Hiroo Studio</InlineLink>,
        my independent product studio. I work there as an{' '}
        <Strong>agentic engineer</Strong>: I own the product decisions, the
        architecture and the final review, while AI agents such as Claude Code
        and Codex write much of the code, tests and documentation with me under
        one shared set of studio rules. That is how one person can design,
        build and ship iOS, macOS and web products all the way to the App
        Store.
      </p>
      <p>
        Most of the products are AI-native too: Receipts uses AI to turn a
        WhatsApp chat into a receipt you can share, and Shopthread connects
        Etsy shops to Claude over MCP. You can find them all on the{' '}
        <InlineLink href={localizePath(locale, '/projects')}>projects</InlineLink>{' '}
        page.
      </p>
      <p>
        But I&apos;m not just a developer. I spend a serious amount of time
        researching markets, reading about finance, and managing my own
        investment portfolio. It started with <em>Rich Dad, Poor Dad</em> and
        turned into a rabbit hole I never want to leave. I believe
        understanding money is as important as understanding code &mdash;
        they&apos;re both systems, and both reward long-term thinking.
      </p>
      <p>
        Away from the screen I&apos;m usually cycling around Istanbul,
        watching F1, or on the couch with my cat Luna, who runs the house.
      </p>
      <CyclingPhotos locale={locale} />
      <p>
        On this site I write about what I&apos;m learning and what I build,
        and keep notes I don&apos;t want to lose.
      </p>
    </>
  )
}

function now(locale: Locale) {
  const galata = (
    <a
      href="https://galatafinance.com"
      target="_blank"
      rel="noopener noreferrer"
    >
      Galata Finance
    </a>
  )

  if (locale === 'tr') {
    return (
      <>
        <p>
          Prisync’te Senior Software Developer olarak çalıştım (2023–Ağustos 2026; Node.js, React, AWS).
        </p>
        <p>
          Hiroo Studio’yu agentic engineer olarak yürütüyorum; kodun büyük
          kısmını AI ajanları benimle birlikte yazıyor.
        </p>
        <p>
          iPhone için AI destekli Chat Wrapped uygulaması Receipts App
          Store’da yayında.
        </p>
        <p>
          Etsy mağazalarını Claude’dan yönetmeyi sağlayan Shopthread erken
          erişimde.
        </p>
        <p>
          {galata} web’de ve App Store’da, Place Timer Mac App Store’da yayında.
        </p>
        <p>Uzun vadeli yatırım stratejileri araştırıyorum.</p>
        <p>Daha düzenli yazmaya çalışıyorum.</p>
      </>
    )
  }

  return (
    <>
      <p>
        I was a Senior Software Developer at Prisync from 2023 to August 2026 (Node.js, React, AWS).
      </p>
      <p>
        Running Hiroo Studio as an agentic engineer; AI agents write much of
        the code with me.
      </p>
      <p>
        Receipts, an AI Chat Wrapped app for iPhone, is live on the App Store.
      </p>
      <p>Shopthread, which lets Etsy sellers run their shop from Claude, is in early access.</p>
      <p>
        {galata} is live on the web and the App Store; Place Timer is on the
        Mac App Store.
      </p>
      <p>Researching long-term investment strategies.</p>
      <p>Trying to write more consistently.</p>
    </>
  )
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).about

  return (
    <Interior template="about">
      <header className={styles.header}>
        <PageTitle>{t.title}</PageTitle>
      </header>
      <div className={styles.about}>
        <div className={styles.portrait}>
          <Image
            src="/arda.jpg"
            alt="Arda Ipek"
            width={960}
            height={640}
            priority
            sizes="240px"
            className={styles.portraitImg}
          />
        </div>
        <div className={styles.story}>{story(locale)}</div>
        <aside className={`${styles.aside} ${styles.now}`}>
          <h2>{t.now}</h2>
          <div className={styles.nowList}>{now(locale)}</div>
          <p className={styles.updated}>{t.lastUpdated}</p>
          <p className={styles.actions}>
            <Link href={localizePath(locale, '/cv')}>CV</Link>
            <a href="mailto:ardaipek66@gmail.com">{locale === 'tr' ? 'E-posta' : 'Email'}</a>
          </p>
        </aside>
      </div>
    </Interior>
  )
}
