import type { Locale } from './config'

const en = {
  meta: {
    description:
      'Senior Software Engineer | Applied AI & Agentic Systems building AI-powered products at Hiroo Studio. Investor, researcher, cyclist.',
  },
  nav: {
    writing: 'Writing',
    investing: 'Investing',
    projects: 'Projects',
    bookshelf: 'Bookshelf',
    resources: 'Resources',
    photos: 'Photos',
    cv: 'CV',
    about: 'About',
    toggleMenu: 'Toggle menu',
    toggleTheme: 'Toggle theme',
    language: 'Language',
  },
  home: {
    greeting: 'Hey, I’m Arda',
    introBeforeLink:
      'I’m based in Istanbul and work on backend systems. I build my own apps at ',
    introAfterLink: ', my independent product studio.',
    investmentJournal: 'Investment journal',
    building: 'Building',
    sampleData: 'Sample data',
    allProjects: 'All projects',
    recentlyWritten: 'Recently written',
    allPosts: 'All posts',
    elsewhere: 'Elsewhere',
  },
  stats: {
    title: 'AI usage',
    period: 'Last 30 days',
    tokens: 'Tokens',
    tools: {
      claude: 'Claude',
      codex: 'Codex',
      antigravity: 'Antigravity',
      cursor: 'Cursor',
    },
    running: 'Running agents (hourly)',
    reviews: 'Reviews',
    mergedPrs: 'Merged PRs',
    deploys: 'Deploys',
  },
  projects: {
    title: 'Projects',
    description: 'AI-powered products I design, build and ship at Hiroo Studio.',
    intro:
      'Products I design, build and ship at Hiroo Studio, my independent product studio — from the backend to the App Store. I work as a Senior Software Engineer | Applied AI & Agentic Systems: I own the product, the architecture and the review, while AI agents like Claude Code write much of the code with me. Each one starts as something I need myself.',
    shipped: 'Shipped',
    inTheWorks: 'In the works',
    status: {
      live: 'Live',
      earlyAccess: 'Early access',
      soon: 'Coming soon',
      building: 'In development',
      paused: 'On hold',
    },
    links: {
      website: 'Website',
      webApp: 'Web app',
      appStore: 'App Store',
      macAppStore: 'Mac App Store',
      claudePlugin: 'Claude plugin (GitHub)',
      support: 'Support',
    },
    back: 'Projects',
    whatItDoes: 'What it does',
    whereItStands: 'Where it stands',
    builtWith: 'Built with',
    platforms: 'Platforms',
    since: 'Since',
    role: 'Role',
    solo: 'Solo, agentic — design, code with AI agents, launch',
  },
  writing: {
    title: 'Writing',
    description: 'Thoughts on software, investment, and life.',
    empty: 'Coming soon.',
    loading: 'Loading the archive.',
    unavailable: 'The archive didn’t load.',
    retry: 'Try again',
  },
  investing: {
    title: 'Investing',
    description: 'Market notes, portfolio thoughts, and investment journal.',
    intro:
      'Personal market notes and portfolio thinking. Not financial advice — just me trying to make sense of things.',
    principlesTitle: 'My Principles',
    principles: [
      'Think in decades, not quarters.',
      'Understand what you own.',
      'Risk management over return chasing.',
      'Stay curious, stay patient.',
    ],
    journal: 'Journal',
    empty: 'No published investing notes yet.',
    toolTitle: 'Tool I use',
    bookshelfLink: 'Bookshelf · Finance',
    resourcesLink: 'Resources',
    loading: 'Loading the journal.',
    unavailable: 'The journal didn’t load.',
    retry: 'Try again',
  },
  bookshelf: {
    title: 'Bookshelf',
    description: 'Books that shaped my thinking.',
    intro:
      'Books that changed how I think. There are others; these are the ones I remember best.',
    categories: {
      Finance: 'Finance',
      Engineering: 'Engineering',
      Self: 'Self',
    },
  },
  resources: {
    title: 'Resources',
    description: 'Newsletters, podcasts, and tools I follow.',
    intro:
      'Things I read, listen to, and use regularly. Updated as I discover new ones.',
    empty: 'Coming soon.',
    loading: 'Loading resources.',
    unavailable: 'The resource list didn’t load.',
    retry: 'Try again',
  },
  about: {
    title: 'About',
    description: 'The story behind the person.',
    now: 'Now',
    lastUpdated: 'Last updated: December 2026',
  },
  photos: {
    title: 'Photos',
  },
  newsletter: {
    title: 'Bülten & Defter',
    body: 'Notes on products, investing and how I work.',
    languageNote: 'Currently published in Turkish.',
    emailLabel: 'Email address',
    placeholder: 'Your email',
    submit: 'Subscribe',
  },
}

export type Dictionary = typeof en

const tr: Dictionary = {
  meta: {
    description:
      'Hiroo Studio’da AI destekli ürünler geliştiren Senior Software Engineer | Applied AI & Agentic Systems. Yatırımcı, araştırmacı, bisikletçi.',
  },
  nav: {
    writing: 'Yazılar',
    investing: 'Yatırım',
    projects: 'Projeler',
    bookshelf: 'Kitaplık',
    resources: 'Kaynaklar',
    photos: 'Fotoğraflar',
    cv: 'CV',
    about: 'Hakkımda',
    toggleMenu: 'Menüyü aç/kapat',
    toggleTheme: 'Temayı değiştir',
    language: 'Dil',
  },
  home: {
    greeting: 'Selam, ben Arda',
    introBeforeLink:
      'İstanbul’da yaşıyorum. Gündüzleri backend sistemleriyle çalışıyorum. Kendi uygulamalarımı bağımsız stüdyom ',
    introAfterLink: ' çatısı altında geliştiriyorum.',
    investmentJournal: 'Yatırım günlüğü',
    building: 'Geliştirdiklerim',
    sampleData: 'Örnek veri',
    allProjects: 'Tüm projeler',
    recentlyWritten: 'Son yazılar',
    allPosts: 'Tüm yazılar',
    elsewhere: 'Bağlantılar',
  },
  stats: {
    title: 'AI kullanımı',
    period: 'Son 30 gün',
    tokens: 'Token',
    tools: {
      claude: 'Claude',
      codex: 'Codex',
      antigravity: 'Antigravity',
      cursor: 'Cursor',
    },
    running: 'Çalışan ajan (saatlik)',
    reviews: 'İnceleme',
    mergedPrs: 'Birleşen PR',
    deploys: 'Dağıtım',
  },
  projects: {
    title: 'Projeler',
    description: 'Hiroo Studio’da tasarlayıp geliştirdiğim ve yayına aldığım AI destekli ürünler.',
    intro:
      'Bağımsız ürün stüdyom Hiroo Studio’da backend’den App Store’a kadar tasarlayıp geliştirdiğim ve yayına aldığım ürünler. Senior Software Engineer | Applied AI & Agentic Systems olarak çalışıyorum: ürün, mimari ve son kontrol bende; kodun büyük kısmını Claude Code gibi AI ajanları benimle birlikte yazıyor. Her biri kendi ihtiyacımdan doğuyor.',
    shipped: 'Yayında',
    inTheWorks: 'Yolda',
    status: {
      live: 'Yayında',
      earlyAccess: 'Erken erişim',
      soon: 'Yakında',
      building: 'Geliştiriliyor',
      paused: 'Beklemede',
    },
    links: {
      website: 'Web sitesi',
      webApp: 'Web uygulaması',
      appStore: 'App Store',
      macAppStore: 'Mac App Store',
      claudePlugin: 'Claude eklentisi (GitHub)',
      support: 'Destek',
    },
    back: 'Projeler',
    whatItDoes: 'Neler yapıyor',
    whereItStands: 'Şu anki durum',
    builtWith: 'Kullanılan teknolojiler',
    platforms: 'Platformlar',
    since: 'Başlangıç',
    role: 'Rol',
    solo: 'Tek kişi, agentic — tasarım, AI ajanlarla kod, yayın',
  },
  writing: {
    title: 'Yazılar',
    description: 'Yazılım, yatırım ve hayat üzerine düşünceler.',
    empty: 'Yakında.',
    loading: 'Arşiv yükleniyor.',
    unavailable: 'Arşiv yüklenmedi.',
    retry: 'Tekrar dene',
  },
  investing: {
    title: 'Yatırım',
    description: 'Piyasa notları, portföy düşünceleri ve yatırım günlüğü.',
    intro:
      'Kişisel piyasa notlarım ve portföy düşüncelerim. Yatırım tavsiyesi değildir — sadece olan biteni anlamaya çalışıyorum.',
    principlesTitle: 'İlkelerim',
    principles: [
      'Çeyreklerle değil, on yıllarla düşün.',
      'Sahip olduğun şeyi anla.',
      'Getiri kovalamak yerine riski yönet.',
      'Meraklı ve sabırlı kal.',
    ],
    journal: 'Günlük',
    empty: 'Henüz yayımlanmış yatırım notu yok.',
    toolTitle: 'Kullandığım araç',
    bookshelfLink: 'Kitaplık · Finans',
    resourcesLink: 'Kaynaklar',
    loading: 'Günlük yükleniyor.',
    unavailable: 'Günlük yüklenmedi.',
    retry: 'Tekrar dene',
  },
  bookshelf: {
    title: 'Kitaplık',
    description: 'Düşünce biçimimi şekillendiren kitaplar.',
    intro:
      'Düşünme biçimimi değiştiren kitaplar. Başkaları da var; en çok aklımda kalanlar bunlar.',
    categories: {
      Finance: 'Finans',
      Engineering: 'Mühendislik',
      Self: 'Kişisel gelişim',
    },
  },
  resources: {
    title: 'Kaynaklar',
    description: 'Takip ettiğim bültenler, podcast’ler ve araçlar.',
    intro:
      'Düzenli olarak okuduğum, dinlediğim ve kullandığım şeyler. Yenilerini keşfettikçe güncelliyorum.',
    empty: 'Yakında.',
    loading: 'Kaynaklar yükleniyor.',
    unavailable: 'Kaynak listesi yüklenmedi.',
    retry: 'Tekrar dene',
  },
  about: {
    title: 'Hakkımda',
    description: 'Kişinin arkasındaki hikâye.',
    now: 'Şimdi',
    lastUpdated: 'Son güncelleme: Aralık 2026',
  },
  photos: {
    title: 'Fotoğraflar',
  },
  newsletter: {
    title: 'Bülten & Defter',
    body: 'Ürünler, yatırım ve çalışma biçimim üzerine notlar.',
    languageNote: '',
    emailLabel: 'E-posta adresi',
    placeholder: 'E-posta adresin',
    submit: 'Abone ol',
  },
}

const dictionaries: Record<Locale, Dictionary> = { en, tr }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
