import type { Locale } from '@/i18n/config'

/** Inline code inside a string is written between backticks. */
export type CaseBlock =
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'table'; label: string; head: string[]; rows: string[][] }
  | { kind: 'links'; items: { label: string; href: string }[] }

export type CaseSection = { heading: string; blocks: CaseBlock[] }

export type CaseContent = {
  title: string
  /** First sentence of the lead, used for the page description. */
  description: string
  /** The opening paragraph, shown under the title. */
  lead: string
  sections: CaseSection[]
}

export const caseSlugs = ['agent-orchestration', 'galata-finance', 'receipts', 'shiploud'] as const

export type CaseSlug = (typeof caseSlugs)[number]

export const cases: Record<CaseSlug, Record<Locale, CaseContent>> = {
  'agent-orchestration': {
    tr: {
      title: 'Hiroo Studio: ajan "bitti" dediğinde ona nasıl güveniyorum?',
      description:
        'Hiroo Studio benim tek kişilik stüdyom. Kodun ve metnin çoğunu ajanlar yazıyor; Claude Code, Codex ve Antigravity kullanıyorum.',
      lead: 'Hiroo Studio benim tek kişilik stüdyom. Kodun ve metnin çoğunu ajanlar yazıyor; Claude Code, Codex ve Antigravity kullanıyorum. Kuralları, rolleri ve mimari kararları ben belirliyorum, son onayı da ben veriyorum.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'Bir ajanın "bitti" demesi işin bittiğini göstermiyor. Testlerin geçmesi de her zaman yetmiyor, çünkü testin kendisi yanlış bir varsayıma dayanabiliyor. Kontrolü işi yapandan ayırmam gerekiyordu.',
            },
          ],
        },
        {
          heading: 'Karar',
          blocks: [
            {
              kind: 'p',
              text: 'Üç katmanlı bir yapı kurdum. Koordinatör ajan işi ilgili projenin yönetici ajanına veriyor, o da uzman bir ajana.',
            },
            {
              kind: 'p',
              text: 'Uzman yalnız yazılı görev tanımını görüyor. Orada amaç, kapsam dışı kalanlar, yetkiler, kabul ölçütü ve istenen kanıt yazıyor.',
            },
            {
              kind: 'p',
              text: 'Hiçbir ajan kendi işini onaylayamıyor. İşi temiz bağlamla açılan ayrı bir inceleyici alıyor, testleri kendisi çalıştırıyor ve PASS ya da FAIL veriyor. Dosya düzenleme aracı yok ama terminali var. Kurala göre bir iş en fazla iki kez revizyona dönüyor, sonra karar bana geliyor. Push, deploy, canlı veri ve harcama için de benim onayım gerekiyor.',
            },
          ],
        },
        {
          heading: 'Örnek: 201 test',
          blocks: [
            {
              kind: 'p',
              text: 'Galata Finance\'te kullanıcı, bir AI asistanına verdiği erişimi iptal edebiliyor. 12 Aralık 2026\'da bu işin web tarafında 201 testin 201\'i geçti.',
            },
            {
              kind: 'p',
              text: 'İnceleyici yine de FAIL verdi. Web, iptal yanıtında `{ id, revokedAt, active }` bekliyordu, API ise `{ ok: true }` döndürüyordu. Erişim iptal edilecek ama ekranda hâlâ "Aktif" yazacaktı. Testler bunu yakalamadı, çünkü testteki sahte yanıt gerçek yanıta uymuyordu.',
            },
            {
              kind: 'p',
              text: 'API düzeltildi, iki taraf da ikinci incelemeden PASS aldı. Commit ondan sonra atıldı.',
            },
          ],
        },
        {
          heading: 'Ölçüm',
          blocks: [
            {
              kind: 'p',
              text: '6–19 Aralık 2026 arasında kararı net okunan 114 inceleme var: 72 PASS, 42 FAIL. FAIL\'lerin 13\'ü kod, betik ya da site değişikliğinde, 29\'u belge, kural, metin ve veri işlerinde. Aynı iş birkaç kez FAIL alabildiği için bu sayı hata sayısı olarak okunmamalı.',
            },
            {
              kind: 'p',
              text: 'İlk sayımım yanlıştı. Sayaç metindeki son PASS ya da FAIL kelimesini karar sanıyordu ve 22 FAIL\'i PASS yazmıştı.',
            },
            {
              kind: 'p',
              text: 'Ajan raporlarını sabit kurallarla denetleyen küçük bir araç da var. Elimde elle seçilmiş 31 sentetik vakanın sonucu var. Kuralları yazan taraf vakaları da seçti, "bitti" işaretlerini de vakalara baştan yazdı. Bu yüzden sayılar kuralların neyi yakaladığını gösteriyor, başarı oranı olarak okunmamalı. "Bitti" sözüne inanınca 26 hatalı raporun 25\'i kabul ediliyor, araçla 1\'i. O vakada kanıt ve inceleme tutarlı biçimde uydurulmuştu. İkisi de 5 doğru raporun 1\'ini reddediyor.',
            },
          ],
        },
      ],
    },
    en: {
      title: 'Hiroo Studio: how do I trust an agent that says "done"?',
      description:
        'Hiroo Studio is my one-person studio. Agents write most of the code and copy, using Claude Code, Codex and Antigravity.',
      lead: 'Hiroo Studio is my one-person studio. Agents write most of the code and copy, using Claude Code, Codex and Antigravity. I set the rules, roles and architecture, and I give final approval.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'An agent saying "done" doesn\'t show that the work is done. Passing tests don\'t always settle it either, because a test can rest on a wrong assumption. I needed to separate the checking from the doing.',
            },
          ],
        },
        {
          heading: 'Decision',
          blocks: [
            {
              kind: 'p',
              text: 'I set up three layers. A coordinator agent hands work to a project\'s manager agent, which hands it to a specialist.',
            },
            {
              kind: 'p',
              text: 'The specialist sees only a written brief: the goal, what is out of scope, permissions, acceptance criteria and the evidence I expect.',
            },
            {
              kind: 'p',
              text: 'No agent can approve its own work. A separate reviewer starts with a clean context, runs the tests itself and returns PASS or FAIL. It has a terminal but no file editing tool. By the rule, work can go back for revision twice at most, then the decision comes to me. Pushes, deploys, live data and spending also need my approval.',
            },
          ],
        },
        {
          heading: 'Example: 201 tests',
          blocks: [
            {
              kind: 'p',
              text: 'In Galata Finance, users can revoke access they gave an AI assistant. On December 12, 2026, the web side of this work passed 201 of 201 tests.',
            },
            {
              kind: 'p',
              text: 'The reviewer still returned FAIL. The web app expected `{ id, revokedAt, active }` in the revoke response, but the API returned `{ ok: true }`. Access would have been revoked while the screen still said "Active". The tests missed it because their mock response didn\'t match the real one.',
            },
            {
              kind: 'p',
              text: 'The API was fixed, and both sides passed a second review before the commit.',
            },
          ],
        },
        {
          heading: 'Measurement',
          blocks: [
            {
              kind: 'p',
              text: 'Between December 6 and 19, 2026, 114 reviews had a clear verdict: 72 PASS and 42 FAIL. Of the FAILs, 13 were on code, script or site changes and 29 on documents, rules, copy and data. The same work can fail more than once, so this shouldn\'t be read as a bug count.',
            },
            {
              kind: 'p',
              text: 'My first count was wrong. The counter took the last PASS or FAIL in the text as the verdict and recorded 22 FAILs as PASS.',
            },
            {
              kind: 'p',
              text: 'A small tool also checks agent reports against fixed rules. I have results from 31 hand-picked synthetic cases. The side that wrote the rules also chose the cases and wrote the "done" claims into them, so the numbers show what the rules catch and aren\'t a success rate. Taking "done" at face value accepts 25 of 26 faulty reports; the tool accepts 1, where the evidence and review were made up consistently. Both reject 1 of the 5 correct reports.',
            },
          ],
        },
      ],
    },
  },
  'galata-finance': {
    tr: {
      title: 'Galata Finance: MCP sunucusunda yazma yetkisi ve geri alma',
      description:
        'Galata Finance için geliştirdiğim MCP sunucusu, bir AI asistanının kullanıcı adına finansal kayıtları okumasına ve değiştirmesine izin veriyor.',
      lead: 'Galata Finance için geliştirdiğim MCP sunucusu, bir AI asistanının kullanıcı adına finansal kayıtları okumasına ve değiştirmesine izin veriyor. Sunucudaki 23 araç için yazma yetkilerini kayıt türüne göre ayırdım, tekrarlanan istekleri ve geri alma işlemlerini sahte verilerle test ettim. Uzaktan MCP sunucusu ve v0.3.2 eklentisi Aralık 2026’da Claude Directory’de Community katmanında yayına çıktı.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'Model aynı isteği iki kez gönderebilir. Ağ hatasından sonra yeniden deneyebilir, yanlış kaydı seçebilir ya da kullanıcının vermediği bir yazma iznini denemeye çalışabilir. Kayıt kullanıcının. Bu yüzden her yazmanın geri alınabilmesi ve ne yaptığının izinin kalması gerekiyordu.',
            },
          ],
        },
        {
          heading: 'Yetki',
          blocks: [
            {
              kind: 'p',
              text: 'Streamable HTTP üzerinde çalışan sunucuda bağlantı OAuth 2.1 ile kuruluyor. Yetkilendirme isteğinde PKCE (`S256`) zorunlu; böylece kodu kullanan istemcinin yetkilendirmeyi başlatan istemci olduğunu doğrulayabiliyorum. Toplam 10 yetki kapsamı tanımlı. Bağlantı varsayılan olarak salt okunur kapsamlarla açılıyor; yazma kapsamları ve izleme listesi notları izin ekranında ayrıca seçilirse veriliyor.',
            },
            {
              kind: 'p',
              text: '23 aracın 14’ü okuma, 9’u yazma ve geri alma aracı. Her yazma aracı, dokunduğu kayıt türü için ayrı bir kapsam ister. İşlem kaydı `transactions:write`, izleme listesi `watchlist:write`, yıllık hedefler `goals:write` ister. Salt okunur bir anahtar yazma aracını doğrudan çağırırsa sunucu reddeder. Sunucu bu yetkiyi servis katmanında kontrol eder.',
            },
            {
              kind: 'p',
              text: 'Geri alma da aynı kapsamı ister. Bir aktiviteyi geri almak, o aktivitenin kayıt türünde yazma yapmak demek. Testte, izleme listesi ekleme aktivitesini yalnızca `goals:write` kapsamı olan bir token geri almaya çalıştığında `InsufficientScope` hatası dönüyor. Başka bir kullanıcının aynı aktiviteyi geri almaya çalışması "Activity record not found" yanıtı alıyor ve o aktivite diğer kullanıcının listesinde görünmüyor.',
            },
            {
              kind: 'p',
              text: '`undo_agent_action` aracı bulunsa da mevcut kaydın üzerine yazan, kaydı silen ya da işlemi geri alan 5 aracın tamamında `destructiveHint: true` işaretli; istemci bu çağrılardan önce kullanıcıdan açık onay istiyor. Galata Finance kişisel bir portföy ve bütçe kayıt defteri olduğu için araçlar yalnız gerçekleşmiş kayıtları deftere işliyor; aracı kuruma emir iletmiyor ve para transferi yapmıyor.',
            },
          ],
        },
        {
          heading: 'Tekrarlanan istekler',
          blocks: [
            {
              kind: 'p',
              text: 'İstemci bir `idempotency_key` gönderiyor. Sunucu anahtarı ve araç adı ile argümanların bir özetini saklıyor. Özet alınmadan önce nesne anahtarları sıralanıyor, bu yüzden alanların sırası sonucu değiştirmiyor. Aynı anahtar aynı içerikle gelirse önceki yanıt dönüyor ve yazma yeniden yapılmıyor. Aynı anahtar farklı bir içerikle gelirse istek reddediliyor.',
            },
            {
              kind: 'p',
              text: 'Anahtar, iş başlamadan önce atomik olarak alınıyor. Aynı anahtarla yarışan iki özdeş istekte tek yazma kalıyor. Yazma hata verirse anahtar temizleniyor, yeniden deneme yapılabiliyor.',
            },
            {
              kind: 'p',
              text: 'Geri almada da aynı mantık var. Aynı aktivite için iki geri alma aynı anda gelirse yalnızca biri çalışıyor ve yan etki bir kez koşuyor. Yan etki hata verirse `undoneAt` alanı aynı veritabanı işlemi içinde eski değerine, yani null\'a dönüyor. Aktivite yeniden geri alınabilir kalıyor.',
            },
          ],
        },
        {
          heading: 'Yazma, denetim ve veri',
          blocks: [
            {
              kind: 'p',
              text: 'Yazma ile denetim kaydı birlikte yazılıyor. Denetim kaydı yazılamazsa yazma da geri alınıyor. Testte, işlem silme ve diğer yazmalar `mcp_activity_logs` kaydı oluşturulamadığında atomik olarak geri alınıyor.',
            },
            {
              kind: 'p',
              text: 'Denetim ve idempotency tablolarında düz finansal veri tutulmuyor, bunu bir test kontrol ediyor. Şifreleme başarısız olursa ya da saklanan şifreli zarf kurcalanmışsa sunucu kapalı başarısız oluyor. Şifreleme öncesinde yazılmış düz metin kayıtlar okunmaya devam ediyor.',
            },
          ],
        },
        {
          heading: 'Test',
          blocks: [
            {
              kind: 'p',
              text: 'Yazma servisinin spec dosyasında 13 test var. Testler sahte veritabanı ve servis katmanıyla çalışıyor. Gerçek bir Claude bağlantısıyla uçtan uca çalıştırılmadı.',
            },
          ],
        },
        {
          heading: 'Örnek',
          blocks: [
            {
              kind: 'p',
              text: 'Testte aynı işlem isteği iki kez gönderildi. Anahtar ve alanlar aynıydı. Yazma bir kez yapıldı, ikinci çağrı önceki yanıtı döndürdü. Aynı anahtar bu kez 10 yerine 25 tutarla gelince istek reddedildi. Veriler sahte.',
            },
          ],
        },
        {
          heading: 'Claude Directory yayını',
          blocks: [
            {
              kind: 'p',
              text: '30 Aralık 2026’da uzaktan MCP sunucusu (`https://api.galatafinance.com/api/v1/mcp`) ve 5 skill içeren eklenti paketi (`v0.3.2`) Claude Directory’de `Community` katmanında yayına çıktı; eklenti ile sunucu dizinde otomatik eşleşti. Canlı ortamda `mcp_activity_logs` ve `mcp_idempotency_keys` kayıtları AES-256-GCM ile şifreleniyor ve yazmalar `prisma.$transaction` içinde atomik tamamlanıyor. Yayına çıkarken üç teknik pürüz çözüldü:',
            },
            {
              kind: 'ul',
              items: [
                'Sentetik inceleme hesabını sıfırlayan seed akışı Prisma’nın varsayılan 5 saniyelik etkileşimli transaction sınırına takılıp geri alınıyordu. 5 saniyelik zaman aşımı geri almasını önleyecek şekilde `prisma.$transaction` zaman aşımı 60 saniyeye çıkarıldı (`{ maxWait: 15000, timeout: 60000 }`) ve GoTrue `listUsers` sorgusu sayfalı hale getirildi.',
                'Dizinde sunucu ikonunun uyarı vermeden görünmesi için API kökünde `/favicon.ico` ve `/icon.png` dosyaları `Cross-Origin-Resource-Policy: cross-origin` başlığıyla sunuldu, `/.well-known/oauth-authorization-server` çıktısına `logo_uri` eklendi ve MCP `initialize` içindeki `serverInfo` alanına ikon bilgileri konuldu.',
                'Eklenti metinlerinde geçen betik adları, CLI komutları ve ayar dosyası isimleri dizinin politika tarayıcısına takıldı. Metinler `v0.3.0` sürümünden `v0.3.2` sürümüne güncellenerek `claude plugin validate --profile directory --strict` kontrolünden geçirildi.',
              ],
            },
            {
              kind: 'links',
              items: [
                {
                  label: 'Eklenti deposu (GitHub)',
                  href: 'https://github.com/aardaipek/galata-finance-plugin',
                },
                {
                  label: 'Destek ve kurulum',
                  href: 'https://galatafinance.com/support.html',
                },
              ],
            },
          ],
        },
        {
          heading: 'Sınırlar',
          blocks: [
            {
              kind: 'ul',
              items: [
                'Kullanım verisi yok. Kaç kişinin kullandığını, hangi araçları çağırdığını ve geri alma sıklığını bilmiyorum.',
                'Taban ölçülmedi. Bu kontroller olmasaydı kaç kopya kayıt oluşacağını hesaplamadım.',
                'Modelin doğru kaydı seçme oranı ölçülmedi. Sunucu yetki ve tekrar kurallarını uygular. Modelin kullanıcının niyetini doğru anladığını göstermez.',
                '23 aracın gerçek kullanımı tek tek ölçülmedi.',
                'Kayıt Claude Directory’de `Community` katmanında yer alıyor (`Verified` incelemesi tamamlanmış değil).',
                'Canlı Claude Directory üzerinden sıfırdan kurulum kontrolü (clean-install smoke check) henüz yapılmadı; sıradaki adım bu.',
                'OpenAI Plugins Directory başvurusu (`galata-finance-openai-plugin-v0.3.0.zip`) henüz tamamlanmadı, hazırlık aşamasında.',
              ],
            },
          ],
        },
      ],
    },
    en: {
      title: 'Galata Finance: write permissions and undo in an MCP server',
      description:
        'I built an MCP server that lets an AI assistant read and update financial records on behalf of a Galata Finance user.',
      lead: 'I built an MCP server that lets an AI assistant read and update financial records on behalf of a Galata Finance user. The server exposes 23 tools, scopes writes by record type, and tests retries and undo operations with synthetic data. Both the remote MCP connector and the v0.3.2 plugin went live in the Claude Directory under the Community tier in December 2026.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'A model can send the same request twice. It can retry after a network error, pick the wrong record, or attempt a write the user never granted. The records belong to the user, so every write had to be reversible and leave a trace.',
            },
          ],
        },
        {
          heading: 'Permissions',
          blocks: [
            {
              kind: 'p',
              text: 'Clients connect over Streamable HTTP and authenticate with OAuth 2.1. The authorization request requires PKCE (`S256`), which lets the server check that the client redeeming the code is the one that started the flow. Across 10 scopes, connections open read-only by default; write scopes and watchlist notes stay opt-in on the consent screen.',
            },
            {
              kind: 'p',
              text: 'Of the 23 tools, 14 read data and 9 handle writes or undo. Each write tool requires a scope for the record type it touches. Transaction writes need `transactions:write`, watchlist changes need `watchlist:write`, and goals need `goals:write`. A read-only key that calls a write tool directly is rejected by the server. The service layer enforces this check.',
            },
            {
              kind: 'p',
              text: 'Undo uses the same scopes. Reversing an activity is a write against that record type, so the token needs the matching scope. In one test, a token that only had `goals:write` tried to undo a watchlist addition and got `InsufficientScope`. Another user who tries to undo the same activity gets "Activity record not found", and the activity does not appear in their list.',
            },
            {
              kind: 'p',
              text: 'Even though `undo_agent_action` exists, all 5 tools that overwrite, delete, or undo records carry `destructiveHint: true` so clients ask for confirmation before mutating existing state. Because Galata Finance is a personal portfolio and budget bookkeeping ledger, the tools only record realized entries; they never submit brokerage orders or transfer money.',
            },
          ],
        },
        {
          heading: 'Repeated requests',
          blocks: [
            {
              kind: 'p',
              text: 'Clients send an `idempotency_key`. The server stores the key and a hash of the tool name and arguments. Object keys are sorted before hashing, so field order does not change the result. The same key with the same content returns the stored response and does not write again. The same key with different content is rejected.',
            },
            {
              kind: 'p',
              text: 'The key is claimed atomically before any work starts. In the concurrency test, two identical requests with one key race, and only one write is recorded. If the write fails, the claim is cleaned up so a retry can run.',
            },
            {
              kind: 'p',
              text: 'Concurrent undo calls get the same treatment. When two undos of the same activity arrive together, only one runs, and its side effect executes once. If the side effect fails, `undoneAt` is reset to null inside the same database transaction, so the activity can be undone again.',
            },
          ],
        },
        {
          heading: 'Writes, audit and data at rest',
          blocks: [
            {
              kind: 'p',
              text: 'A write and its audit entry are committed together. If the audit row cannot be created, the write is rolled back. One test covers this for transaction deletes and other writes.',
            },
            {
              kind: 'p',
              text: 'The audit and idempotency tables hold no plaintext financial data, and a test checks that. If encryption fails or a stored envelope has been tampered with, the server fails closed. Plaintext rows written before encryption was added are still readable.',
            },
          ],
        },
        {
          heading: 'Test coverage',
          blocks: [
            {
              kind: 'p',
              text: 'The write service spec has 13 tests. They run against a fake database and the service layer. None of them connects a real assistant end to end.',
            },
          ],
        },
        {
          heading: 'Synthetic example',
          blocks: [
            {
              kind: 'p',
              text: 'In one test, the same transaction request was sent twice with the same key and the same fields. The write happened once, and the second call returned the first response. Reusing the key with a different amount (25 instead of 10) was rejected. The data is synthetic.',
            },
          ],
        },
        {
          heading: 'Claude Directory release',
          blocks: [
            {
              kind: 'p',
              text: 'On December 30, 2026, the remote MCP connector (`https://api.galatafinance.com/api/v1/mcp`) and the 5-skill plugin bundle (`v0.3.2`) went live in the Claude Directory under the `Community` tier, with automatic connector matching. In production, `mcp_activity_logs` and `mcp_idempotency_keys` rows are encrypted at rest with AES-256-GCM and committed inside atomic `prisma.$transaction` calls. Shipping to the directory required solving three concrete issues:',
            },
            {
              kind: 'ul',
              items: [
                'Resetting the synthetic review account hit Prisma’s default 5-second interactive transaction timeout and rolled back. The `prisma.$transaction` timeout was raised to 60 seconds (`{ maxWait: 15000, timeout: 60000 }`) to prevent the 5-second timeout rollback, and GoTrue `listUsers` was paginated.',
                'To display the connector icon in the directory without warnings, the API root now serves `/favicon.ico` and `/icon.png` with `Cross-Origin-Resource-Policy: cross-origin`, `/.well-known/oauth-authorization-server` advertises `logo_uri`, and MCP `initialize` includes icons in `serverInfo`.',
                'The Claude Directory policy scanner rejected references to scripts, CLI commands, and settings filenames inside the plugin text. Cleaning those up from `v0.3.0` to `v0.3.2` got the bundle through `claude plugin validate --profile directory --strict`.',
              ],
            },
            {
              kind: 'links',
              items: [
                {
                  label: 'Plugin repository (GitHub)',
                  href: 'https://github.com/aardaipek/galata-finance-plugin',
                },
                {
                  label: 'Support and setup',
                  href: 'https://galatafinance.com/support.html',
                },
              ],
            },
          ],
        },
        {
          heading: 'Limits',
          blocks: [
            {
              kind: 'ul',
              items: [
                "No usage data. I don't know how many people use it, which tools they call, or how often they undo.",
                'No baseline. I did not measure how many duplicate records these controls prevent.',
                "Model accuracy was not measured. The server enforces scope and repeat rules. That does not show the model understood the user's intent.",
                'The 23 tools were not measured one by one in real use.',
                'The listing sits in the `Community` tier of the Claude Directory (`Verified` review has not been completed).',
                'A clean-install smoke check directly from the live Claude Directory is still next.',
                'The OpenAI Plugins Directory submission (`galata-finance-openai-plugin-v0.3.0.zip`) is still in progress.',
              ],
            },
          ],
        },
      ],
    },
  },
  receipts: {
    tr: {
      title: 'Receipts: model alıntılarını sohbete karşı kontrol etmek',
      description:
        'Receipts’te modelin alıntıladığı her cümleyi, o sözü söylediğini belirttiği kişinin mesajlarında arayan bir kontrol geliştirdim.',
      lead: 'Receipts’te modelin alıntıladığı her cümleyi, o sözü söylediğini belirttiği kişinin mesajlarında arayan bir kontrol geliştirdim. Üç sentetik sohbetle yapılan 15 denemede 127 alıntının 125’i kaynakla eşleşti.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'Model bir alıntı uydurabilir ya da gerçek bir cümleyi yanlış kişiye yazabilir. Okuyan bunu gerçek sanır. Analiz için sohbet metni de bir model çağrısına gidiyor. Neyin gideceği ayrı bir karar.',
            },
          ],
        },
        {
          heading: 'Karar',
          blocks: [
            {
              kind: 'p',
              text: 'Analizden önce cihaz, katılımcı adlarını P1 ve P2 gibi takma adlarla değiştiriyor. Mesajların içinde kişiyi tanımlayabilecek ayrıntılar kalabiliyor.',
            },
            {
              kind: 'p',
              text: 'Şema yanıtın biçimini kontrol eder: alanlar, sayılar, izin verilen değerler. Bir alıntının gerçekten söylenip söylenmediğini şema bilemez. Bu yüzden şemadan sonra ikinci bir kontrol çalışıyor.',
            },
            {
              kind: 'p',
              text: 'Alıntı kontrolü şöyle işliyor. Alıntı küçük harfe çevriliyor ve boşluklar tekilleştiriliyor. En az dört boşluksuz karakter içermesi gerekiyor. Arama yalnızca alıntının atfedildiği kişinin kendi mesajlarında yapılıyor. Başka birinin mesajında geçmesi yetmiyor. Bulunamayan alıntı düşüyor. Grup için yazılan \"efsane mesaj\" doğrulanamazsa boş bırakılıyor.',
            },
            {
              kind: 'p',
              text: 'Kontrolün sınırı açık: bu bir alt dize eşleşmesi. İroniyi, bağlamı ya da özetin tamamının doğruluğunu kanıtlamaz. Yalnızca alıntının o kişinin mesajları arasında geçtiğini gösterir.',
            },
          ],
        },
        {
          heading: 'Test',
          blocks: [
            {
              kind: 'p',
              text: 'Üç sentetik sohbet kullandım. Beş yapılandırma denedim: üç Sonnet, iki Gemini. Her sohbet ve yapılandırma çiftinde bir koşu var, toplam 15 koşu.',
            },
            {
              kind: 'ul',
              items: [
                '15 koşunun tamamı yanıt verdi.',
                "127 alıntıdan 125'i kontrolü geçti.",
                'Sonnet koşularında üretilen 77 alıntının tamamı doğrulandı.',
                "Gemini koşularında üretilen 50 alıntının 48'i doğrulandı. Düşen iki alıntının ikisi de Gemini koşularındaydı.",
                'Medyan koşu süresi 16,77 saniye, toplam 81.870 token.',
              ],
            },
          ],
        },
        {
          heading: 'Örnek',
          blocks: [
            {
              kind: 'p',
              text: 'Düşen iki alıntıyı elle incelemedim. Gerçek ama kısa ya da birden çok kişiye ait bir alıntı da düşebilir. Bu yüzden o iki kaydın hata olup olmadığını bilmiyorum.',
            },
            {
              kind: 'p',
              text: 'Ayrıca bir birim testinde, sohbette hiç geçmeyen uydurma bir alıntı içeren sentetik bir sohbet kuruldu. Kontrol alıntıyı düşürdü, yalnızca doğrulanan alıntılar kaldı.',
            },
          ],
        },
        {
          heading: 'Sınırlar',
          blocks: [
            {
              kind: 'ul',
              items: [
                'Üç sentetik sohbet. Gerçek sohbetlerde aynı oranın çıkacağını varsaymıyorum.',
                'Her yapılandırma-sohbet çiftinde tek koşu. Koşular arasındaki dağılım ölçülmedi.',
                'Doğrulanmış alıntı doğru alıntı demek değil. 125 alıntının anlamını bir insan ya da ikinci bir değerlendirici okumadı.',
                'Kısa ya da çok kişili alıntılar gerçek olsa da düşebilir.',
              ],
            },
          ],
        },
      ],
    },
    en: {
      title: "Receipts: checking a model's quotes against the chat",
      description:
        'I built a check in Receipts that looks for each quote in the messages of the person the model attributed it to.',
      lead: 'I built a check in Receipts that looks for each quote in the messages of the person the model attributed it to. Across 15 runs on three synthetic chats, 125 of 127 quotes matched the source.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'A model can invent a quote, or attribute a real sentence to the wrong person. The reader takes the quote as fact. Chat text also goes to a model call for analysis, so what leaves the device is a separate decision.',
            },
          ],
        },
        {
          heading: 'Decisions',
          blocks: [
            {
              kind: 'p',
              text: 'Before analysis, the app replaces participant names with aliases such as P1 and P2 on the device. Details in message text can still identify someone.',
            },
            {
              kind: 'p',
              text: 'The schema checks the shape of the answer: fields, numbers and allowed values. A schema cannot tell whether a quote was actually said, so a second check runs after schema validation.',
            },
            {
              kind: 'p',
              text: 'The quote check works like this. The quote is lowercased and whitespace is collapsed. It must contain at least four non-space characters. It is searched only in messages from the person it is attributed to. A match in someone else\'s messages does not count. A quote that is not found is dropped. If the group\'s "legendary message" cannot be verified, the field is set to null.',
            },
            {
              kind: 'p',
              text: 'The check has a clear limit. It is a substring match. It does not establish irony, context, or that a whole summary is accurate. It only shows that the quote appears in that person\'s messages.',
            },
          ],
        },
        {
          heading: 'Experiment',
          blocks: [
            {
              kind: 'p',
              text: 'Three synthetic chats and five configurations (three Sonnet, two Gemini). Each chat and configuration pair got one run, for 15 runs in total.',
            },
            {
              kind: 'ul',
              items: [
                'All 15 runs returned a response.',
                '125 of 127 quotes passed the check.',
                'All 77 quotes from the Sonnet runs passed. 48 of 50 from the Gemini runs passed. Both dropped quotes came from Gemini runs.',
                'Median run time was 16.77 seconds, with 81,870 tokens in total.',
              ],
            },
          ],
        },
        {
          heading: 'Example',
          blocks: [
            {
              kind: 'p',
              text: 'I did not review the two dropped quotes by hand. A real quote that is short, or that spans several people, can also be dropped, so I don\'t know whether those two were errors.',
            },
            {
              kind: 'p',
              text: 'A separate unit test built a synthetic chat with an invented quote that appears nowhere in the messages. The check dropped it, and only verified quotes were kept.',
            },
          ],
        },
        {
          heading: 'Limits',
          blocks: [
            {
              kind: 'ul',
              items: [
                "Three synthetic chats. I don't assume real chats would produce the same ratio.",
                'One run per chat and configuration pair. Variance across runs was not measured.',
                'A passed check is not proof of a correct quote. No human or second evaluator read the meaning of the 125 quotes.',
                'Short or multi-person quotes can be dropped even when they are real.',
              ],
            },
          ],
        },
      ],
    },
  },
  shiploud: {
    tr: {
      title: 'Shiploud: hikâye kanalları için senaryo modeli seçimi',
      description:
        'Shiploud’da senaryo, seslendirme ve video üretimini tek akışta birleştirdim.',
      lead: 'Shiploud’da senaryo, seslendirme ve video üretimini tek akışta birleştirdim. Senaryo karşılaştırmasında dört model, üç Türkçe hikâye kanalının gerçek istemleriyle denendi.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'Bir model sahne sayısını tutturup metni çok kısa bırakabiliyor. Sahne sayısına bakan kontrol bunu yakalamıyor. Seçim, uzunluk uyumu ile maliyet arasında bir denge gerektiriyordu.',
            },
          ],
        },
        {
          heading: 'Karar',
          blocks: [
            {
              kind: 'p',
              text: 'Hikâye kanallarında konu seçimi, senaryo yazımı ve senaryo eleştirisi için ayrı bir model tanımlanabiliyor. Böylece bu adımlarda kullanılan modeli diğer kanalları etkilemeden değiştirebiliyorum.',
            },
            {
              kind: 'p',
              text: 'Yanıt yarıda kesilirse sistem hata veriyor. Zorunlu alanlar eksikse modelden bunları bir kez tamamlamasını istiyor. İkinci yanıt da şemaya uymuyorsa işlem duruyor.',
            },
          ],
        },
        {
          heading: 'Karşılaştırma',
          blocks: [
            {
              kind: 'p',
              text: 'Dört model, üç Türkçe kanalın gerçek istemleriyle denendi. Hakem Claude Sonnet 5\'ti. Puan 25 üzerinden verildi.',
            },
            {
              kind: 'table',
              label: 'Model karşılaştırması',
              head: ['Model', 'Uzunluk hedefini tutan kanal (3 üzerinden)', 'Ortalama puan'],
              rows: [
                ['Gemini 3.8 Flash', '3', '18,0'],
                ['Mistral Large 4', '3', '17,0'],
                ['DeepSeek v4.1 Flash', '2', '15,0'],
                ['GLM 5.3 Flash', '1', '15,3'],
              ],
            },
            {
              kind: 'p',
              text: 'Gemini 3.8 Flash ve Mistral Large 4 üç kanalın hepsinde uzunluk hedefini tuttu. Ortalama puanda Gemini biraz önde. DeepSeek iki kanalda, GLM bir kanalda hedefi tuttu.',
            },
          ],
        },
        {
          heading: 'Örnek',
          blocks: [
            {
              kind: 'p',
              text: 'DeepSeek bir senaryoda 20, GLM ise 8 kelime üretti. İki çıktı da istenen sahne sayısını tutturdu. Yalnızca sahneleri saysaydık iki kısa metin de kontrolden geçecekti.',
            },
          ],
        },
        {
          heading: 'Sınırlar',
          blocks: [
            {
              kind: 'p',
              text: 'Karşılaştırma 14 Ekim 2026’da üç hikâye kanalının istemleriyle yapıldı. Puanları tek bir model verdi. Videoların izlenme ve tamamlanma oranlarını ölçmedik.',
            },
          ],
        },
      ],
    },
    en: {
      title: 'Shiploud: choosing a script model for story channels',
      description: 'I connected scriptwriting, speech synthesis and video generation in Shiploud.',
      lead: 'I connected scriptwriting, speech synthesis and video generation in Shiploud. The script evaluation covered four models and used real prompts from three Turkish-language story channels.',
      sections: [
        {
          heading: 'Problem',
          blocks: [
            {
              kind: 'p',
              text: 'A model can match the scene count and still return a very short script. A check on scene count alone does not catch that. The choice had to balance length compliance against cost.',
            },
          ],
        },
        {
          heading: 'Decisions',
          blocks: [
            {
              kind: 'p',
              text: 'Story channels can use a separate model for topic selection, scriptwriting and critique. This lets me change the model for those steps without affecting other channels.',
            },
            {
              kind: 'p',
              text: 'A truncated response raises an error. If required fields are missing, the system asks the model to supply them once. If the second response still fails schema validation, processing stops.',
            },
          ],
        },
        {
          heading: 'Comparison',
          blocks: [
            {
              kind: 'p',
              text: 'Four models were run on real prompts from three Turkish channels. Claude Sonnet 5 judged the outputs, scoring out of 25.',
            },
            {
              kind: 'table',
              label: 'Model comparison',
              head: ['Model', 'Channels that met the length target (of 3)', 'Average score'],
              rows: [
                ['Gemini 3.8 Flash', '3', '18.0'],
                ['Mistral Large 4', '3', '17.0'],
                ['DeepSeek v4.1 Flash', '2', '15.0'],
                ['GLM 5.3 Flash', '1', '15.3'],
              ],
            },
            {
              kind: 'p',
              text: 'Gemini 3.8 Flash and Mistral Large 4 met the length target on all three channels. Gemini had the slightly higher average score. DeepSeek met it on two channels and GLM on one.',
            },
          ],
        },
        {
          heading: 'Example',
          blocks: [
            {
              kind: 'p',
              text: 'One DeepSeek script contained 20 words and one GLM script just 8. Both had the requested number of scenes. A scene count check alone would have accepted both scripts.',
            },
          ],
        },
        {
          heading: 'Limits',
          blocks: [
            {
              kind: 'p',
              text: 'The comparison used prompts from three story channels on 14 October 2026. A single model scored the scripts. We did not measure video views or completion rates.',
            },
          ],
        },
      ],
    },
  },
}

export function isCaseSlug(value: string): value is CaseSlug {
  return (caseSlugs as readonly string[]).includes(value)
}

export function getCase(locale: Locale, slug: string): CaseContent | null {
  if (!isCaseSlug(slug)) return null
  return cases[slug][locale] ?? null
}
