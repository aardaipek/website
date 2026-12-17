export type Lang = 'tr' | 'en'

export type Copy = { tr: string; en: string }

export function tx(locale: Lang, copy: Copy): string {
  return copy[locale]
}

export const person = {
  name: 'Arda İpek',
  title: 'Backend & Applied AI Engineer',
  location: { tr: 'İstanbul, UTC+3', en: 'Istanbul, UTC+3' } satisfies Copy,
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

/** Confirmed CV text. De Marke has a title and dates only; no contribution is invented. */
export const summary: Copy = {
  tr: '7 yıl backend ve full-stack geliştirme yaptım. Hiroo Studio’da mimariyi ben belirliyorum. Kodlama ajanlarına işi bölüp veriyorum ve son kod incelemesini kendim yapıyorum.',
  en: 'I spent 7 years in backend and full-stack roles. At Hiroo Studio, I design the architecture, split the work among coding agents and review the code before release.',
}

export const agentPractice: Copy = {
  tr: 'Kodu yazan ajandan ayrı bir ajana inceleme yaptırıyorum. Bu sitede ikinci ajan, bağlantı kesildikten sonra gelen bir yanıtın eski ajan sayısını yeniden ekrana getirebildiğini fark etti. Düzeltmeden sonra aynı durumu Playwright ile test ettik. Test sonuçlarına ve koda bakıp neyi yayınlayacağıma ben karar veriyorum.',
  en: 'I have a second agent review the first agent’s code. On this site, the reviewer spotted a bug that could bring an old agent count back on screen after the connection dropped. We added a Playwright test for that scenario. I review the code and test results before deciding what to ship.',
}

export const jobs: {
  period: Copy
  org: Copy
  role: string
  body?: Copy
}[] = [
  {
    period: { tr: 'Nisan 2026 – Bugün', en: 'Apr 2026 – Present' },
    org: { tr: 'Hiroo Studio', en: 'Hiroo Studio' },
    role: 'Founder & Engineer',
    body: {
      tr: 'Receipts’te sohbetleri iPhone’da ayrıştırıp isimleri takma adlarla değiştirdim. AI analizi için açık onay ve tek kullanımlık erişim şartı koydum. 3 sentetik sohbette 15 deneme yaptım. 127 alıntının 125’i doğru kişinin mesajıyla eşleşti. Galata Finance’te kullanıcıların günlük dille yazdığı işlemleri kaydetmek için bir dil modeli kullandım.',
      en: 'In Receipts, I built on-device chat parsing, replaced names with aliases and required explicit consent and a single-use ticket for AI analysis. Across 15 runs on 3 synthetic chats, 125 of 127 quotes matched a message from the attributed speaker. In Galata Finance, I used an LLM to let people log transactions in everyday language.',
    },
  },
  {
    period: { tr: 'Nis 2023 – Ağu 2026', en: 'Apr 2023 – Aug 2026' },
    org: { tr: 'Prisync', en: 'Prisync' },
    role: 'Senior Software Developer',
    body: {
      tr: 'PHP’den NestJS ve React’e geçişi yönettim. İşlem hacmi artarken AWS maliyetleri yaklaşık %50 düştü. Shopify uygulamasını ve günde yaklaşık 10 milyon olayı işleyen asenkron webhook altyapısını geliştirdim.',
      en: 'I led the migration from PHP to NestJS and React. AWS costs fell by about 50% as transaction volume grew. I built the Shopify app and an asynchronous webhook pipeline that processed about 10 million events a day.',
    },
  },
  {
    period: { tr: 'Nis 2021 – Nis 2023', en: 'Apr 2021 – Apr 2023' },
    org: { tr: 'Martı', en: 'Martı' },
    role: 'Backend Developer',
    body: {
      tr: 'Günde yaklaşık 100 bin yolculuğun yapıldığı platform için ödeme entegrasyonları geliştirdim. Cüzdan entegrasyonunu iOS, Android ve ürün ekipleriyle birlikte yönettim.',
      en: 'I built payment integrations for a platform handling about 100,000 rides a day. I led the wallet integration across the iOS, Android and product teams.',
    },
  },
  {
    period: { tr: 'Eyl 2019 – Nis 2021', en: 'Sep 2019 – Apr 2021' },
    org: { tr: 'PrimeApps (Jitterbit)', en: 'PrimeApps (Jitterbit)' },
    role: 'Software Developer',
    body: {
      tr: 'ERP ve İK low-code uygulamalarını C#/.NET ve AngularJS ile geliştirdim.',
      en: 'I built ERP and HR low-code applications with C#/.NET and AngularJS.',
    },
  },
  {
    period: { tr: 'Nis 2019 – Eyl 2019', en: 'Apr 2019 – Sep 2019' },
    org: { tr: 'De Marke Labs', en: 'De Marke Labs' },
    role: 'Junior Software Developer',
  },
]

export const education = {
  period: '2014–2018',
  org: { tr: 'Haliç Üniversitesi', en: 'Haliç University' },
  program: {
    tr: 'İşletme Enformatiği, Lisans',
    en: 'Bachelor’s degree in Business Informatics',
  },
}

export const skills = [
  { label: { tr: 'Backend', en: 'Backend' }, items: ['TypeScript', 'Node.js', 'NestJS'] },
  { label: { tr: 'Veri ve altyapı', en: 'Data & infrastructure' }, items: ['PostgreSQL', 'Redis', 'AWS'] },
  { label: { tr: 'Web ve mobil', en: 'Web & mobile' }, items: ['React', 'SwiftUI'] },
  { label: { tr: 'Yapay zekâ', en: 'Applied AI' }, items: ['Claude Code', 'Codex', 'LLM evaluation'] },
]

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

export const careerBlurb = summary

export const engineeringQuality: {
  title: Copy
  steps: { title: Copy; body: Copy }[]
  linkLabel: Copy
} = {
  title: {
    tr: 'Mühendislik kalitesi',
    en: 'Engineering quality',
  },
  steps: [
    {
      title: { tr: 'Kapsam ve mimari', en: 'Scope and architecture' },
      body: {
        tr: 'İşe başlamadan kapsam ve mimari sınırlar netleşiyor.',
        en: 'Scope and architectural boundaries are set before work starts.',
      },
    },
    {
      title: { tr: 'Bağımsız inceleme', en: 'Independent review' },
      body: {
        tr: 'Kodu yazan ajan kendi işini onaylamıyor, ayrı bir AI modeli inceliyor.',
        en: 'The coding agent never approves its own work, so a separate AI model reviews it.',
      },
    },
    {
      title: { tr: 'Otomatik kontroller', en: 'Automated checks' },
      body: {
        tr: 'Her değişiklik test, build ve güvenlik taramasından geçiyor. Ajanların teslim için zorunlu görevleri yerine getirmeleri gerekiyor.',
        en: 'Every change runs through tests, a build and a security scan. Agents have to complete the required tasks before handing off.',
      },
    },
    {
      title: { tr: 'Merge ve yayın', en: 'Merge and release' },
      body: {
        tr: 'Kritik kararlar insan onayına bırakılmış durumda, merge ve deploy kritik konular harici otomatik çıkıyor.',
        en: 'Critical decisions are left to human approval, and merges and deploys go out automatically except for critical issues.',
      },
    },
  ],
  linkLabel: {
    tr: 'Çalışma biçimim',
    en: 'How I work',
  },
}

export const pdfFiles = {
  tr: '/cv/arda-ipek-tr.pdf',
  en: '/cv/arda-ipek-en.pdf',
} as const
