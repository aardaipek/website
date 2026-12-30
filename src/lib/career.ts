export type Lang = 'tr' | 'en'

export type Copy = { tr: string; en: string }

export function tx(locale: Lang, copy: Copy): string {
  return copy[locale]
}

export const availability: Copy = {
  tr: 'İş fırsatlarına açığım',
  en: 'Open to opportunities',
}

export const person = {
  name: 'Arda İpek',
  title: 'Senior Software Engineer | Applied AI & Agentic Systems',
  location: {
    tr: 'İstanbul, UTC+3',
    en: 'Istanbul, UTC+3',
  },
  email: 'ardaipek66@gmail.com',
  portfolio: {
    label: 'ardaipek.net',
    href: {
      tr: 'https://ardaipek.net/tr',
      en: 'https://ardaipek.net',
    },
  },
  links: [
    { name: 'LinkedIn', label: 'linkedin.com/in/ardaipek', href: 'https://linkedin.com/in/ardaipek' },
    { name: 'GitHub', label: 'github.com/aardaipek', href: 'https://github.com/aardaipek' },
  ],
}

export const summary = {
  tr: 'Yedi yıldır yazılım geliştiriyorum. Martı’da ödeme sistemleri, Prisync’te e-ticaret altyapısı üzerine çalıştım. Şimdi Hiroo Studio’da finans, sohbet analizi ve içerik üretimi için yapay zekâ uygulamaları geliştiriyorum.',
  en: 'I spent seven years building backend and full-stack applications, including payment integrations at Martı and e-commerce infrastructure at Prisync. At Hiroo Studio, I build AI tools for personal finance, chat analysis and video production.',
}

export const hirooRole = {
  org: 'Hiroo Studio',
  role: 'Founder & Engineer',
  period: {
    tr: 'Nis 2026 – Bugün',
    en: 'Apr 2026 – Present',
  },
}

export const aiProjects = [
  {
    name: 'Hiroo Studio',
    caseSlug: 'agent-orchestration',
    scope: {
      tr: 'Ajan orkestrasyonu',
      en: 'Agent orchestration',
    },
    text: {
      tr: 'Kodun çoğunu AI ajanlarının yazdığı tek kişilik stüdyomda rolleri, yetkileri ve inceleme kurallarını tasarladım. Her işi, yapandan ayrı bir inceleyici ajanın kontrol etmesi gerekiyor. 6–19 Aralık 2026 arasında kararı net okunan 114 incelemenin 42’si işi geri çevirdi.',
      en: 'Designed the roles, permissions and review rules for a one-person studio where AI agents write most of the code. Work has to be checked by a separate reviewer agent, never by the one that did it. Of 114 reviews with a clear verdict between December 6 and 19, 2026, 42 sent the work back.',
    },
  },
  {
    name: 'Galata Finance',
    caseSlug: 'galata-finance',
    scope: {
      tr: 'MCP erişimi ve işlem güvenliği',
      en: 'MCP permissions and transaction safety',
    },
    text: {
      tr: 'AI asistanlarının finansal kayıtlara erişmesi için OAuth 2.1/PKCE kullanan bir MCP sunucusu geliştirdim. Okuma ve yazma izinlerini ayırdım. Aynı istek tekrarlandığında ikinci bir kayıt oluşmasını önledim ve işlemleri geri alma olanağı ekledim. 30 Aralık 2026’da Claude Directory’de yayımlandı.',
      en: 'Built an MCP server with OAuth 2.1/PKCE to let AI assistants access financial records. Separated read and write permissions, made writes idempotent and added an undo option. Published to the Claude Directory on December 30, 2026.',
    },
  },
  {
    name: 'Receipts',
    caseSlug: 'receipts',
    scope: {
      tr: 'Alıntı doğrulama',
      en: 'Quote verification',
    },
    text: {
      tr: 'Sohbetleri iPhone’da ayrıştırıp isimleri takma adlarla değiştirdim. Modelin aktardığı sözleri doğru kişinin mesajlarında arayan bir kontrol geliştirdim. 3 sentetik sohbette 15 denemede üretilen 127 alıntının 125’i kaynakla eşleşti.',
      en: 'Replaced names with aliases on the iPhone before sending chat excerpts for analysis. Built a check that matched 125/127 quotes to messages from the attributed speaker across 15 runs on 3 synthetic chats.',
    },
  },
  {
    name: 'Shiploud',
    caseSlug: 'shiploud',
    scope: {
      tr: 'Video üretimi ve model seçimi',
      en: 'Video production and model selection',
    },
    text: {
      tr: 'Senaryo, seslendirme ve video kliplerini tek bir üretim akışında birleştirdim. Üç Türkçe kanal için 4 modeli karşılaştırdım. İki model de üç kanalın tamamında senaryo uzunluğu hedefini karşıladı.',
      en: 'Connected scriptwriting, speech synthesis and video generation in one workflow. In a 4-model comparison across three Turkish channels, two models met the script length target every time.',
    },
  },
]

// Prior chronological roles (De Marke Labs intentionally has title and dates only).
export const priorJobs = [
  {
    org: 'Prisync',
    role: 'Senior Software Developer',
    period: {
      tr: 'Haz 2023 – Eyl 2026',
      en: 'Jun 2023 – Sep 2026',
    },
    bullets: {
      tr: [
        'PHP’den NestJS ve React’e geçişi yönettim. İşlem hacmi artarken AWS maliyetleri yaklaşık %50 düştü.',
        'Shopify uygulamasını ve günde yaklaşık 10 milyon olay işleyen asenkron webhook altyapısını geliştirdim.',
      ],
      en: [
        'Led the migration from PHP to NestJS and React. AWS costs dropped by ~50% as transaction volume grew.',
        'Built the Shopify app and an asynchronous webhook pipeline handling ~10M events/day.',
      ],
    },
  },
  {
    org: 'Martı',
    role: 'Backend Developer',
    period: {
      tr: 'Eki 2021 – May 2023',
      en: 'Oct 2021 – May 2023',
    },
    bullets: {
      tr: [
        'Günde ~100 bin yolculuğun olduğu platformda ödeme entegrasyonları, Node.js ve .NET Core servisleri geliştirdim.',
        'Cüzdan entegrasyonunu iOS, Android ve ürün ekipleriyle birlikte yürüttüm.',
      ],
      en: [
        'Built payment integrations and Node.js / .NET Core services for a platform handling ~100k rides/day.',
        'Coordinated wallet integration across iOS, Android, and product teams.',
      ],
    },
  },
  {
    org: 'PrimeApps (Jitterbit)',
    role: 'Software Developer',
    period: {
      tr: 'Eki 2019 – Eki 2021',
      en: 'Oct 2019 – Oct 2021',
    },
    bullets: {
      tr: ['C#/.NET Core, AngularJS ve Angular ile ERP ve İK low-code uygulamaları geliştirdim.'],
      en: ['Built ERP and HR low-code applications in C#/.NET Core, AngularJS and Angular.'],
    },
  },
  {
    org: 'De Marke Labs',
    role: 'Junior Software Developer',
    period: {
      tr: 'Nis 2019 – Eyl 2019',
      en: 'Apr 2019 – Sep 2019',
    },
    bullets: null,
  },
]

export const skills = [
  {
    label: { tr: 'Applied AI', en: 'Applied AI' },
    items: ['MCP', 'Multi-Agent Orchestration', 'Tool Calling', 'Structured Outputs', 'Agent Evaluation', 'Output Validation', 'Multimodal AI', 'LLM Evaluation'],
  },
  {
    label: { tr: 'Backend', en: 'Backend' },
    items: ['TypeScript', 'Node.js', 'NestJS', '.NET Core', 'OAuth 2.1 / PKCE', 'Idempotency'],
  },
  {
    label: { tr: 'Veri & Altyapı', en: 'Data & Infra' },
    items: ['PostgreSQL', 'Redis', 'AWS'],
  },
  {
    label: { tr: 'Web & Mobil', en: 'Web & Mobile' },
    items: ['React', 'Next.js', 'SwiftUI'],
  },
]

export const education = {
  org: {
    tr: 'Haliç Üniversitesi',
    en: 'Haliç University',
  },
  program: {
    tr: 'İşletme Enformatiği, Lisans',
    en: 'Bachelor’s degree in Business Informatics',
  },
  period: '2014–2018',
}

export const labels = {
  tr: {
    priorExperience: 'ÖNCEKİ DENEYİM',
    selectedAi: 'SEÇİLİ AI ÇALIŞMALARI',
    skills: 'TEKNİK YETKİNLİKLER',
    education: 'EĞİTİM',
  },
  en: {
    priorExperience: 'PRIOR EXPERIENCE',
    selectedAi: 'SELECTED AI WORK',
    skills: 'TECHNICAL SKILLS',
    education: 'EDUCATION',
  },
}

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
        tr: 'Yayın için onay gerekir.',
        en: 'Releases require approval.',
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
