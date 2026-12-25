import type { Locale } from '@/i18n/config'

export type ToolScreenId = 'overview' | 'lessons' | 'rules'

type Section = {
  screen: ToolScreenId
  title: string
  text: string
  /** Backticks mark labels quoted from the Turkish interface. */
  caption: string
  /** Phone crop caption when it differs from `caption`. */
  captionCrop?: string
  alt: string
  altPhone: string
}

type Copy = {
  homeSentence: string
  homeLink: string
  description: string
  intro: string
  interfaceNote?: string
  sections: Section[]
  limits: { title: string; source: string; items: string[] }
  finalLink: string
}

const name = 'Peron'
const slug = 'peron'

const copy: Record<Locale, Copy> = {
  tr: {
    homeSentence: 'Ajanlarımı takip etmek için kendime yaptığım Mac uygulaması.',
    homeLink: "Peron'un ayrıntıları",
    description: 'Peron, ajanlarımı takip etmek için kendime yaptığım bir Mac uygulaması.',
    intro:
      'Peron, ajanlarımı takip etmek için kendime yaptığım bir Mac uygulaması. Hangi işlerin sürdüğünü buradan görüyorum, ders ve kural dosyalarını da burada düzenliyorum.',
    sections: [
      {
        screen: 'overview',
        title: 'Genel',
        text: "T3 Code ve Claude Code'da hangi işin ne kadar süredir çalıştığını burada görüyorum. Altında projelerin sıradaki işleri ve son kararlar var. Codex'te çalışan işler bu ekrana gelmiyor.",
        caption: 'Genel ekranı. Her işin altında çalıştığı uygulama ve proje klasörü yazıyor.',
        alt: "Peron'un Genel ekranı: çalışan işlerin listesi ve altında projelerin sıradaki işleri.",
        altPhone: 'Çalışan işlerin listesi; satırlarda işin adı, nerede çalıştığı ve süresi var.',
      },
      {
        screen: 'lessons',
        title: 'Eğitimler',
        text: 'Ajanların hatalarından çıkan ders önerileri burada onayımı bekliyor. Onaylamadan önce dosyada neyin değişeceğini görüyorum, onaylayınca ders o ajanın tanım dosyasına yazılıyor. Reddedersem nedenini yazıyorum ve aynı öneri bir daha karşıma çıkmıyor.',
        caption: 'Eğitimler ekranı. Önerinin altında hata etiketi ve hangi işten çıktığı yazıyor.',
        alt: "Peron'un Eğitimler ekranı: Dersler sekmesinde onay bekleyen ders ile Onayla ve Reddet düğmeleri.",
        altPhone: 'Onay bekleyen bir ders, ait olduğu ajan ve altında Onayla ile Reddet düğmeleri.',
      },
      {
        screen: 'rules',
        title: 'Kurallar',
        text: 'Ajanlara koyduğum kurallar burada. İhlalin nasıl yakalandığı yanında yazıyor, denetlenmeyen kural da öyle işaretli. Bir kuralı değiştirince önce taslak oluyor. O metin incelemeden PASS almadan yürürlüğe alamıyorum. Onaylayınca kural belgelere yazılıyor.',
        caption: 'Kurallar ekranı. Kuralın metni başlığın hemen altında okunuyor.',
        alt: "Peron'un Kurallar ekranı: arama kutusu, süzgeçler ve kural listesi.",
        altPhone: 'Kural listesinden satırlar; her birinde kuralın adı ve kısa metni.',
      },
    ],
    limits: {
      title: 'Kaynak ve sınırlar',
      source: "Peron, Mac'imdeki stüdyo dosyalarını ve yerel kayıtları okuyor, Linear'dan da yalnız okuma yapıyor.",
      items: [
        'Ajan çalıştırmıyor, oturum başlatmıyor.',
        'Commit, push ve deploy yapmıyor.',
        "Finder, GitHub, Linear, T3 Code ve Claude Code'un yerine geçmiyor, gerektiğinde onları açıyor.",
        'Kişisel bir araç, indirilemiyor ve satılmıyor.',
      ],
    },
    finalLink: 'Ajan "bitti" dediğinde ona nasıl güveniyorum?',
  },
  en: {
    homeSentence: 'A Mac app I built for myself to keep track of my AI agents.',
    homeLink: 'More about Peron',
    description: 'Peron is a Mac app I built for myself to keep track of my AI agents.',
    intro:
      "Peron is a Mac app I built for myself to keep track of my AI agents. It shows me which jobs are running, and I edit the agents' lessons and rules in it.",
    interfaceNote: 'The interface is in Turkish.',
    sections: [
      {
        screen: 'overview',
        title: 'Overview',
        text: "This screen lists the jobs running in T3 Code and Claude Code, with how long each has been going. Below that are the next tasks for the projects and the latest decisions. Jobs running in Codex don't show up here.",
        caption: '`Şu an çalışan`: running now. `dk`: minutes. `Sıradaki işler`: up next.',
        captionCrop: '`Şu an çalışan`: running now. `Claude uygulaması`: the Claude app. `dk`: minutes.',
        alt: "Peron's overview screen: a list of running jobs, with the next tasks for the projects below it.",
        altPhone: "A list of running jobs; each row has the job's name, where it is running and for how long.",
      },
      {
        screen: 'lessons',
        title: 'Lessons',
        text: "Lessons proposed from agents' mistakes wait here for my approval. I see the file change first, and once I approve, the lesson is written into that agent's definition file. If I reject one I note why, and that proposal doesn't come back.",
        caption: '`Onay bekleyen`: awaiting approval. `Onayla`: approve. `Reddet`: reject.',
        alt: "Peron's lessons screen: a proposed lesson with buttons to approve or reject it.",
        altPhone: 'A lesson waiting for a decision, the agent it belongs to, and two buttons under it.',
      },
      {
        screen: 'rules',
        title: 'Rules',
        text: "These are my rules for the agents. Each shows how violations are caught, and unchecked rules say so. An edit starts as a draft, and I can't apply it until that exact text passes review. When I approve, it's written into the rule documents.",
        caption: "`Yeni kural`: new rule. `Önem`: importance. `Uygulama yolu`: how it's enforced.",
        captionCrop: '`Kural`: rule. The bold line is its name, and the smaller text below is the rule itself.',
        alt: "Peron's rules screen: a search box, filters and the list of rules.",
        altPhone: "Rows from the rule list, each with the rule's name and its short text.",
      },
    ],
    limits: {
      title: 'Sources and limits',
      source: 'Peron reads the studio files and local records on my Mac, and has read-only access to Linear.',
      items: [
        "It doesn't run agents or start sessions.",
        "It doesn't commit, push or deploy.",
        "It doesn't replace Finder, GitHub, Linear, T3 Code or Claude Code; it opens them.",
        "It's for my own use, so there's no download and it isn't for sale.",
      ],
    },
    finalLink: 'How do I trust an agent that says "done"?',
  },
}

export const agentTool = {
  name,
  slug,
  path: `/projects/${slug}`,
  betaLabel: 'Beta',
  casePath: '/cases/agent-orchestration',
  copy,
}
