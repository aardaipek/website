---
date: 2026-12-30
project: website (ardaipek.net) / galata-finance
job: 20261230-website-galata-claude-directory
status: Draft — awaiting Arda approval before Notion/LinkedIn publish
evidence_links:
  - https://github.com/aardaipek/galata-finance-plugin
  - https://galatafinance.com/support.html
  - https://ardaipek.net/tr/cases/galata-finance
  - https://ardaipek.net/cases/galata-finance
---

# Galata Finance — Claude Directory Yayını Teknik Notu (TR / EN)

## Bir MCP sunucusunu Claude Directory'de yayımlarken gerçekte ne çözüldü?

30 Aralık 2026'da Galata Finance'in uzaktan çalışan MCP sunucusu (`https://api.galatafinance.com/api/v1/mcp`) ve eklenti paketi (`v0.3.2`, 5 skill) Claude Directory'de `Community` katmanında yayına girdi. Eklentiyle connector dizinde otomatik eşleşti.

Sunucu Streamable HTTP üzerinde çalışıyor ve 23 araç açıyor: 14 okuma, 9 yazma ve geri alma aracı. Kimlik doğrulama tarafında OAuth 2.1 ve PKCE (`S256`) zorunlu. Toplam 10 yetki kapsamı (scope) tanımladım. Bağlantı varsayılan olarak salt okunur açılıyor; yazma kapsamları ve izleme listesi notları izin ekranında ayrıca seçilmeden verilmiyor. `undo_agent_action` ile işlemleri geri almak mümkün olsa da mevcut kaydın üzerine yazan, kaydı silen veya işlemi geri alan 5 aracın tamamına `destructiveHint: true` ekledim ki istemci her seferinde kullanıcıdan açık onay istesin. Her yazma işlemi, AES-256-GCM ile şifrelenen `mcp_activity_logs` ve `mcp_idempotency_keys` kayıtlarıyla aynı `prisma.$transaction` içinde atomik olarak tamamlanıyor. Galata Finance kişisel bir portföy ve bütçe kayıt defteri olarak çalışıyor. Araçlar yalnız gerçekleşmiş kayıtları deftere işliyor; aracı kuruma emir iletmiyor veya para transferi yapmıyor.

Asıl vakit alan kısım MCP protokolünün kendisinden çok dizin incelemesindeki üç somut pürüz oldu:

1. **5 saniyelik Prisma transaction timeout'u:** Sentetik inceleme hesabını sıfırlayıp dolduran seed akışı, Prisma'nın varsayılan 5 saniyelik etkileşimli transaction sınırına takılıp geri alınıyordu. 5 saniyelik zaman aşımı geri almasını önleyecek şekilde `prisma.$transaction` zaman aşımını 60 saniyeye çıkardım (`{ maxWait: 15000, timeout: 60000 }`) ve mevcut hesabın bulunabilmesi için GoTrue `listUsers` sorgusunu sayfalı hale getirdim.
2. **İkon başlıkları ve OAuth keşif alanları:** Dizinin connector satırında özel ikonun uyarı vermeden görünmesi için yalnız web sitesinde ikon olması yetmedi. API kökünde `/favicon.ico` ve `/icon.png` dosyalarını `Cross-Origin-Resource-Policy: cross-origin` başlığıyla sundum, `/.well-known/oauth-authorization-server` yanıtına `logo_uri` ekledim ve MCP `initialize` içindeki `serverInfo` alanına ikon bilgilerini koydum.
3. **Dizin politika tarayıcısı (`v0.3.0` -> `v0.3.2`):** Eklenti metinlerinin içinde geçen betik adları, CLI komutları ve ayar dosyası isimleri Claude Directory'nin otomatik politika tarayıcısına takıldı. Metinleri temizleyip `claude plugin validate --profile directory --strict` kontrolünden sıfır uyarıyla geçirdikten sonra `v0.3.2` sürümü yayına kabul edildi.

Bugünkü sınırları da açık yazayım. Kayıt şu an `Community` katmanında; `Verified` rozeti yok ve henüz canlı kullanım verisi oluşmadı. Sıradaki iki adım belli: canlı Claude Directory üzerinden sıfırdan kurulum kontrolünü (clean-install smoke check) tamamlamak ve hazırladığım `galata-finance-openai-plugin-v0.3.0.zip` paketiyle OpenAI Plugins Directory başvurusunu göndermek.

- Eklenti deposu: https://github.com/aardaipek/galata-finance-plugin
- Destek ve kurulum: https://galatafinance.com/support.html
- Teknik vaka yazısı: https://ardaipek.net/tr/cases/galata-finance

---

## What it actually took to ship an MCP server and plugin to the Claude Directory

On December 30, 2026, Galata Finance's remote MCP connector (`https://api.galatafinance.com/api/v1/mcp`) and plugin bundle (`v0.3.2`, 5 skills) went live in the Claude Directory under the `Community` tier, with automatic matching between the plugin and the connector.

The server runs over Streamable HTTP and exposes 23 tools: 14 for reading and 9 for writing or undoing entries. Authentication uses OAuth 2.1 with mandatory PKCE (`S256`) across 10 scopes. Connections open read-only by default, and write scopes plus watchlist notes stay opt-in on the consent screen. Even though `undo_agent_action` can revert a change, I set `destructiveHint: true` on all 5 tools that overwrite, delete, or undo records so the client still asks for explicit user confirmation. Every mutation writes its AES-256-GCM encrypted `mcp_activity_logs` and `mcp_idempotency_keys` rows inside the same atomic `prisma.$transaction`. Galata Finance operates strictly as a personal portfolio and budget bookkeeping ledger. The tools record realized entries in that ledger; they never submit brokerage orders or transfer money.

The MCP transport itself was straightforward. Getting past directory validation and production checks came down to three practical snags:

1. **Prisma's 5-second transaction timeout during seeding:** Resetting and seeding the synthetic review account hit Prisma's default 5-second interactive transaction limit and rolled back. To prevent the 5-second timeout rollback, the `prisma.$transaction` timeout was raised to 60 seconds (`{ maxWait: 15000, timeout: 60000 }`), and GoTrue `listUsers` was paginated so the script can locate the existing auth account.
2. **Icon headers and OAuth metadata discovery:** Having an icon on the marketing site wasn't enough for the directory connector row. The API root also had to serve `/favicon.ico` and `/icon.png` with `Cross-Origin-Resource-Policy: cross-origin`, advertise `logo_uri` in `/.well-known/oauth-authorization-server`, and return icon metadata inside MCP `initialize` `serverInfo`.
3. **Directory policy scanner rejections (`v0.3.0` -> `v0.3.2`):** References to helper scripts, CLI commands, and settings filenames inside the plugin text triggered the Claude Directory policy scanner. Stripping those references out got `v0.3.2` cleanly through `claude plugin validate --profile directory --strict`.

Where things stand right now: the listing sits in the `Community` tier (`Verified` review has not been completed), and I don't have live user usage numbers yet. Next up are running a clean-install smoke check straight from the live Claude Directory and submitting the `galata-finance-openai-plugin-v0.3.0.zip` package to the OpenAI Plugins Directory.

- Plugin repository: https://github.com/aardaipek/galata-finance-plugin
- Support & setup: https://galatafinance.com/support.html
- Technical case study: https://ardaipek.net/cases/galata-finance
