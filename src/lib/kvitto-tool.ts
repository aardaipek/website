import type { Locale } from '@/i18n/config'
import type { ProjectListRow } from '@/lib/projects'

type Copy = {
  description: string
  intro: string
  homeNote: string
  listSummary: string
  whatItDoesTitle: string
  whatItDoes: string
  exampleCaption: string
  numbersTitle: string
  numbers: string
  privacyTitle: string
  privacy: string
  limitsTitle: string
  limitsSource: string
  limits: string[]
  sourceTitle: string
  githubLabel: string
  newTab: string
}

const name = 'Kvitto'
const slug = 'kvitto'

const example = `$ kvitto show
Add CSV export to the report page · in progress
Estimated total (USD) ≈ $0.76 · 400,820 tokens

Where did the tokens go?   Cost  Share
First message             $0.49    65%
2 later messages          $0.21    27%
Re-reading earlier text   $0.06     8%

Claude Opus 5.6 · 3 messages
Working time: 6 min
This estimate uses the session log and standard API prices.
Your actual charges may differ. Your subscription may cover this usage.`

const copy: Record<Locale, Copy> = {
  en: {
    description: 'See the estimated cost of each Claude Code session on your computer.',
    intro:
      'Kvitto creates a cost receipt for each Claude Code session on your computer. Its name means “receipt” in Swedish.',
    homeNote: 'Kvitto — local Claude Code receipts',
    listSummary: 'Local receipt for each Claude Code session',
    whatItDoesTitle: 'What it does',
    whatItDoes:
      'You can view a receipt in the terminal and share it as text. Kvitto saves nothing until you run the install command. After that, a local Docker app stores your receipts. On macOS and Linux, you can view saved receipts in your browser.',
    exampleCaption: 'This example from the Kvitto README uses made-up data.',
    numbersTitle: 'How to read the estimate',
    numbers:
      'Kvitto uses Claude Code’s estimate, adds any later usage to that estimate, or calculates the total from the session log at standard API prices. Your actual charges may differ. Your subscription may cover this usage. If Kvitto can’t read a cost, the receipt shows “Could not read” instead of zero.',
    privacyTitle: 'Privacy',
    privacy:
      'A saved title can quote a session’s first message. The tool sends no data to the internet, has no telemetry, and calls no model. Installing downloads build tools from npm and the Node image from Docker Hub.',
    limitsTitle: 'Sources and limits',
    limitsSource: 'Facts below are from the Kvitto README on GitHub.',
    limits: [
      'Claude Code sessions only — not Codex or Antigravity.',
      'Not an npm package or a prebuilt Docker image.',
      'Automatic save and open are not supported on Windows.',
      'Kvitto has only been tested on macOS. The browser page has only been tested in Chrome.',
      'You can use show and share for an unsaved session as long as its log still exists.',
      'You can clone and build the MIT-licensed source from GitHub.',
    ],
    sourceTitle: 'Source',
    githubLabel: 'Open source',
    newTab: '(opens in a new tab)',
  },
  tr: {
    description: 'Her Claude Code oturumu için bilgisayarınızda üretilen yerel maliyet fişi.',
    intro: 'Kvitto, her Claude Code oturumu için bilgisayarınızda bir maliyet fişi oluşturur. İsveççede “kvitto” fiş demektir.',
    homeNote: 'Kvitto — yerel Claude Code fişi',
    listSummary: 'Her Claude Code oturumu için yerel fiş',
    whatItDoesTitle: 'Kvitto ne yapar?',
    whatItDoes:
      'Fişi terminalde görüntüleyebilir ve metin olarak paylaşabilirsiniz. Kvitto, install komutunu çalıştırana kadar hiçbir şey kaydetmez. Kurulumdan sonra fişleri bilgisayarınızdaki Docker uygulamasında saklar. macOS ve Linux’ta kayıtlı fişleri tarayıcıda da açabilirsiniz.',
    exampleCaption: 'Kvitto README’sindeki bu örnekte tüm veriler kurgusaldır.',
    numbersTitle: 'Tahmini tutar nasıl hesaplanır?',
    numbers:
      'Kvitto, Claude Code’un tahminini kullanabilir veya bu tahmine sonraki kullanımın maliyetini ekleyebilir. Toplamı oturum kaydından hesaplarken standart API fiyatlarını kullanır. Ödeyeceğiniz tutar farklı olabilir. Aboneliğiniz bu kullanımı karşılayabilir. Kvitto maliyeti okuyamadığında fişte sıfır yerine “Could not read” gösterir.',
    privacyTitle: 'Gizlilik',
    privacy:
      'Fiş başlığı, oturumun ilk mesajından bir alıntı içerebilir. Kvitto internete veri göndermez, telemetri toplamaz ve model çağırmaz. Kurulum sırasında derleme araçları npm’den, Node imajı Docker Hub’dan indirilir.',
    limitsTitle: 'Kaynak ve sınırlar',
    limitsSource: 'Bu bilgiler GitHub’daki Kvitto README dosyasından alınmıştır.',
    limits: [
      'Kvitto yalnızca Claude Code oturumlarını destekler. Codex ve Antigravity desteği yoktur.',
      'Henüz bir npm paketi veya hazır Docker imajı yoktur.',
      'Windows’ta otomatik kayıt ve open komutu desteklenmez.',
      'Kvitto yalnızca macOS’ta denendi. Web arayüzü yalnızca Chrome’da test edildi.',
      'Fişi kaydetmeseniz de oturum kaydı silinene kadar show ile görüntüleyebilir, share ile paylaşabilirsiniz.',
      'MIT lisanslı kaynak kodunu GitHub’dan klonlayıp derleyebilirsiniz.',
    ],
    sourceTitle: 'Kaynak',
    githubLabel: 'Open source',
    newTab: '(yeni sekmede açılır)',
  },
}

function listRow(locale: Locale): ProjectListRow {
  const contribution = copy[locale].listSummary
  return {
    slug,
    name,
    status: 'building',
    platforms: [],
    tagline: contribution,
    contribution,
  }
}

export const kvittoTool = {
  name,
  slug,
  path: `/projects/${slug}`,
  repo: 'https://github.com/aardaipek/kvitto',
  sourceLabel: 'Open source',
  example,
  copy,
  listRow,
}
