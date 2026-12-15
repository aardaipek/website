export type Lang = 'tr' | 'en'

export type Copy = { tr: string; en: string }

export function tx(locale: Lang, copy: Copy): string {
  return copy[locale]
}

export const person = {
  name: 'Arda İpek',
  title: 'Backend & Applied AI Engineer',
  location: 'İstanbul, UTC+3',
  email: 'ardaipek66@gmail.com',
  links: [
    { name: 'LinkedIn', href: 'https://linkedin.com/in/ardaipek' },
    { name: 'GitHub', href: 'https://github.com/aardaipek' },
    { name: 'X', href: 'https://twitter.com/aardaipek' },
  ],
} as const

export const availability: Copy = {
  tr: 'İş fırsatlarına açığım',
  en: 'Open to opportunities',
}

/** Verified 27 Oct CV order, confirmed by Arda. Do not add months that were not in the source. */
export const jobs: {
  period: Copy
  org: Copy
  role: string
  body?: Copy
}[] = [
  {
    period: { tr: '2026 – Bugün', en: '2026 – Present' },
    org: { tr: 'Hiroo Studio', en: 'Hiroo Studio' },
    role: 'Founder & Engineer',
    body: {
      tr: 'Receipts’in istatistiklerini cihazda hesaplayacak şekilde tasarladım. Shopthread ile Etsy mağazalarını MCP üzerinden Claude’a bağladım.',
      en: 'I designed Receipts to calculate statistics on the device and built Shopthread to connect Etsy shops to Claude through MCP.',
    },
  },
  {
    period: { tr: '2023 – Ağu 2026', en: '2023 – Aug 2026' },
    org: { tr: 'Prisync', en: 'Prisync' },
    role: 'Senior Software Developer',
    body: {
      tr: 'Eski PHP platformunun NestJS ve React’e geçişini yönettim. Shopify entegrasyonunu ve webhook işleme altyapısını kurdum.',
      en: 'I led the migration from PHP to NestJS and React. I built the Shopify integration and the infrastructure for processing webhooks.',
    },
  },
  {
    period: { tr: '2021 – 2023', en: '2021 – 2023' },
    org: { tr: 'Martı', en: 'Martı' },
    role: 'Backend Developer',
    body: {
      tr: 'Masterpass ve cüzdan entegrasyonunu yönettim. iOS, Android ve ürün ekipleriyle backend tarafını koordine ettim.',
      en: 'I led the Masterpass and wallet integration and coordinated backend work with the iOS, Android and product teams.',
    },
  },
  {
    period: { tr: '2019 – 2021', en: '2019 – 2021' },
    org: { tr: 'PrimeApps (Jitterbit)', en: 'PrimeApps (Jitterbit)' },
    role: 'Software Developer',
    body: {
      tr: 'ERP ve İK uygulamaları için C# ve .NET ile REST API’leri, AngularJS ile arayüzler geliştirdim.',
      en: 'I built REST APIs in C# and .NET and AngularJS interfaces for ERP and HR applications.',
    },
  },
  {
    period: { tr: 'Nis – Eyl 2019', en: 'Apr – Sep 2019' },
    org: { tr: 'De Marke Labs', en: 'De Marke Labs' },
    role: 'Junior Software Developer',
  },
]

export const education = {
  period: '2014 – 2018',
  org: { tr: 'Haliç Üniversitesi', en: 'Haliç University' },
  program: { tr: 'İşletme Enformatiği', en: 'Business Informatics' },
}

export const technologies = 'Node.js, NestJS, PostgreSQL, Redis, React, SwiftUI, MCP'

/** Dated benchmark. Not a live counter. */
export const quoteBenchmark = {
  matched: 125,
  total: 127,
  measured: { tr: '29 Eyl 2026', en: '29 Sep 2026' },
  kicker: { tr: 'Receipts · Model deneyi', en: 'Receipts · AI benchmark' },
  headline: {
    tr: 'Modelin yaptığı alıntı konuşmada gerçekten var mı?',
    en: 'Did the model quote something the person actually said?',
  },
  lead: {
    tr: 'Receipts’te istatistikleri iPhone’da hesaplıyorum. Yapay zekânın seçtiği alıntıları kontrol etmek için her alıntıyı o kişinin mesajlarıyla karşılaştırdım.',
    en: 'I calculate the chat statistics on the iPhone. To check the quotes selected by AI, I compared each one with messages from the same speaker.',
  },
  matches: { tr: '125 eşleşme', en: '125 matches' },
  misses: { tr: '2 eşleşmeyen alıntı', en: '2 unmatched quotes' },
  sample: {
    tr: '3 sentetik sohbet, 5 yapılandırma, 15 koşu. Gerçek kullanıcı verisi içermiyor.',
    en: '3 synthetic chats, 5 configurations, 15 runs. No customer conversations.',
  },
  methodTitle: { tr: 'Deney yöntemi', en: 'Method' },
  method: [
    {
      tr: 'Her yapılandırmayı her sohbette bir kere denedim. Sonnet 5.5 ve Gemini 3.8 Flash kullandım. İki eşleşmeyen alıntı da Gemini koşularındaydı. Çentikler sonuca göre gruplandı.',
      en: 'I ran each configuration once per chat with Sonnet 5.5 or Gemini 3.8 Flash. Both unmatched quotes came from Gemini runs. The marks are grouped by outcome.',
    },
    {
      tr: 'Paralel gönderilen 15 isteğin ortalama yanıt süresi 16,2 saniyeydi. Tek kullanıcının bekleme süresini ölçmedim. Toplam 81.870 token. Maliyet kaydı yok. Bu küçük deney yalnızca alıntı eşleşmesini ölçüyor.',
      en: 'The 15 parallel requests averaged 16.2 seconds per response and used 81,870 tokens in total. Single-user latency wasn’t measured. Cost wasn’t recorded. This small sample tests quote matching.',
    },
  ],
}

/** Dated Receipts proxy run. Not a studio-wide quality rate. */
export const proxyTests = {
  passed: 98,
  files: 13,
  measured: { tr: '11 Aralık 2026', en: '11 Dec 2026' },
  scope: { tr: 'Yalnızca proxy testleri', en: 'Proxy tests only' },
  unit: { tr: 'test geçti', en: 'tests passed' },
  detail: {
    tr: '13 test dosyası. 11 Aralık 2026’da yerelde çalıştırdım. iPhone testleri kapsam dışında.',
    en: '13 test files. Run locally on 11 Dec 2026. Excludes iPhone tests.',
  },
  coverageTitle: { tr: 'Ölçüm kapsamı', en: 'Coverage' },
  coverage: {
    tr: 'Stüdyo genelinde güvenilirlik, müdahale gerektiren değişiklikler, dağıtım başarısı ve inceleme etkinliği için doğrulanmış oran yok.',
    en: 'No verified studio-wide rates for reliability, change failures, deployment success or review effectiveness yet.',
  },
}

export const homeProjects: { slug: string; blurb: Copy }[] = [
  {
    slug: 'shopthread',
    blurb: {
      tr: 'Etsy’de ilan, stok ve siparişler için MCP sunucusu',
      en: 'An MCP server for Etsy listings, inventory and orders',
    },
  },
  {
    slug: 'place-timer',
    blurb: {
      tr: 'Çalışma süresini konuma göre takip eden macOS uygulaması',
      en: 'A macOS app that tracks work time by location',
    },
  },
  {
    slug: 'galata-finance',
    blurb: {
      tr: 'Portföy ve kişisel finans takibi',
      en: 'Portfolio and personal finance tracking',
    },
  },
]

export const careerBlurb: Copy = {
  tr: 'Hiroo Studio’da ürün kararlarını, mimariyi ve son incelemeyi ben üstleniyorum. Daha önce Prisync, Martı, PrimeApps ve De Marke Labs’te çalıştım.',
  en: 'At Hiroo Studio I own the product decisions, architecture and final review. Previously at Prisync, Martı, PrimeApps and De Marke Labs.',
}

export const pdfFiles = {
  tr: '/cv/arda-ipek-tr.pdf',
  en: '/cv/arda-ipek-en.pdf',
} as const
