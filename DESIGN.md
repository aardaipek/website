# DESIGN — ardaipek.net · Ana sayfa ve CV

**14.12.2026** · [Kariyer toplantısı](https://app.notion.com/p/43641cc40805818d9301f0c2566019d7) · [HIROO-43](https://app.notion.com/p/43641cc40805814aa93cd3a18c592a1c)

## 1. Sorun ve kullanıcı

İşe alımcı veya birlikte ürün geliştirmek isteyen biri X üzerinden gelir. **Arda hangi teknik kararı aldı, sonucunu nasıl ölçtü ve kendisine nasıl ulaşırım?** Başarı gözlemi: ziyaretçi ilk ekranda unvanı ve CV’yi bulur, bir örneğin neyi ölçtüğünü ve sınırını doğru aktarır, e-postaya ulaşır. Bu bir kullanılabilirlik testi hedefidir.

## 2. Kapsam

- Kişisel ana sayfa, ayrıntılı /cv ve iki sayfa arasında dil korunarak geçiş. Bülten, yazılar, yatırım ve fotoğraf bağlantıları korunur. PRODUCT.md’deki tek bülten çağrısına 14 Aralık kararıyla CV ve iletişim eklenir.
- Ayrı Lab, ajan şeması, ciro, şirket içi kayıtlar, otomatik rezervasyon, PDF üretimi ve yayımlama kapsam dışında. Toplantı ve iki dilde PDF erişimi tasarlanır. Örneklerden yeni başarı iddiası türetilmez.
- Varsayım: önizleme bağımsız bir belge. İngilizce ve Türkçe metinler, Arda seçene kadar yerleşim örneğidir. Ekranda kullanıcıya ait olmayan fotoğraf veya deneyim yer almaz.

## 3. Referanslar

| Kaynak | Görülme | Alınan yöntem | Alınmayan |
|---|---|---|---|
| [Marc Lou](https://marclou.com/) | 14.12.26, toplantıda okunan sayfa metni | Toplamı ürüne bağlamak, dönemi sayı yanında göstermek | Gelir sıralaması, grafik biçimi ve kişisel metin |
| [Nedim](https://ned.im/) ve [CV](https://ned.im/cv) | 14.12.26, toplantıda okunan sayfa metni | Öne çıkan çalışma, ayrı CV’de iletişim ve indirme | DOCX, başkasının kariyer verileri, yerleşimi |
| PRODUCT.md:42–62, src/app/[locale]/page.tsx:47–109 | 14.12.26 | Kişisel ses, gerçek görseller, kenarda bülten | Yalnız geniş ekranda keşfedilen bilgiler |

**Tasarım hafızası** · [PM özeti](https://app.notion.com/p/43641cc4080581b7a1b7fca743a73042)

| Kayıt | Tür | Kapsam | Dayanak | Tasarıma etkisi |
|---|---|---|---|---|
| İki farklı düzen ve zor veri denemesi, PayRule ve Smashing.tools beğenisi | Kullanıcı tercihi | Genel yöntem | PM özeti, 14.12 | İki akış karşılaştırılır. Font ve palet çıkarımı yapılmaz. |
| Ana sayfa aşağı ve yanlara genişlesin, CV’de ayrıntı | Kullanıcı tercihi | Website | Toplantı, 14.12 | Metrikler ana sayfada, tam geçmiş CV’de |
| Arda ilk prototipin düzenini beğendi | Kullanıcı tercihi | Yalnız ardaipek.net | PM özeti, 14.12 | A yönünün sütun ve başlık ritmini koru |
| İlk ölçümde iki istisnayı görünür tutmak yöntemi anlaşılır kılar | Ajan hipotezi | Receipts | 14.12, src/lib/projects.ts:195–201 | Metinle eşlenen çentikler |

## 4. İki yön ve seçim

### Yön A — Kenar notlu kişisel sayfa

    arda ipek                    yazılar · projeler · CV · dil
    portre    Arda İpek / unvan / konum          CV · e-posta
    kullanım  Receipts · karar ve ölçüm          kalite
    ajanlar   125/127 · yöntem açılır            bülten
              projeler · kısa geçmiş · yazılar   fotoğraf

    CV        kişi ve iletişim                   TR / EN PDF
    tarihler  deneyimler ve katkılar             kanıt bağlantıları

Tek akışta kişi, karar ve kanıt birlikte görünür. Bedeli, düşük öncelikli bölümlerin telefonda aşağı inmesi.

### Yön B — Seçili çalışmanın dizini

    kimlik · CV · iletişim
    projeler listesi | seçili projenin kararı, deneyi ve ürün etkisi
    yazı dizini      | kalite, kullanım ve roller
    CV konu dizini   | deneyimlerin tümü ve bölüm bağlantıları

Projeyi seçince aynı alandaki deney ve kapsam değişir. Telefonda proje adı altına ayrıntı açılır. Karşılaştırma kolay, ilk açılışta diğer çalışmalar gizli. Seçim ve geri dönüş durumu ayrıca korunmalı.

### Seçim

A yönü korunur. Katkı ve sonucu ilk tıklamadan önce görmek, tanımadığı bir kişinin işlerini değerlendiren okuyucuya yardım eder. B’yi ürünleri tek tek karşılaştırma baskın göreve dönüştüğünde yeniden dene.

## 5. Tasarım sistemi

**Kod kaynağı** src/app/globals.css:10–55, src/app/[locale]/layout.tsx:13–19, src/components/nav.tsx:31–75. Ölçüler aşağıda aksi belirtilmedikçe öneridir. Yeni değişkenleri prototipin tek stil bloğunda, uygulamada globals.css içinde tanımla.

### Görsel karakter

Kişisel — gerçek portre ve küçük harfli imza, şirket logosu yok. Editoryal — geniş kenar, ince yatay çizgi, kutu yığını yok. Ölçülü — kanıtın birimi ve tarihi yanında, dekoratif sayaç yok.

### Odak sırası

Görsel sıra isim ve rol → Receipts kararı ve örneklem → CV ve iletişim. Klavyede içeriğe atla → üst gezinme → profil eylemleri → yöntem ve proje bağlantıları → destek alanları → alt gezinme. CV’de kimlik ve erişimden sonra en yeni deneyim okunur.

### Tipografi

| Rol | Aile · px/satır · ağırlık | Nerede |
|---|---|---|
| İmza | Aspekta 20/26 · 650 | arda ipek |
| Kişi | Aspekta 48/52, telefonda 34/38 · 650 | Arda İpek |
| Başlık | Aspekta 24/30 · 650 | Bölüm ve unvan, dar alanda 18/24 |
| Gövde | Aspekta 16/25 · 450 | En çok 65 karakter genişliği |
| Not | Aspekta 14/20 · 500 | Tarih ve açıklama |
| Etiket | Aspekta 12/18 · 600 | Kısa üst başlık, 0.1em aralık |
| Veri | Aspekta tabular 32/36 · 650 | Yalnız ana sonuç, diğer sayılar gövde |

Başlıkta mevcut −0.035em korunur. Font yoksa system-ui. Türkçe büyük harf dönüşümü için doğru lang zorunlu.

### Renk anlamları

| Token | İşlev | Açık / koyu | Renk dışı |
|---|---|---|---|
| paper | Zemin | #fafaf9 / #1c1917 | Kesintisiz yüzey |
| ink | Birincil bilgi | #1c1917 / #fafaf9 | Kalın başlık |
| note | Bağlam | #57534e / #d6d3d1 | Tarih ve birim |
| accent | Etkileşim | #b45309 / #fbbf24 | Alt çizgi, 2 px odak |
| line | Bölüm ayracı | #e7e5e4 / #44403c | Boşluk, başlık |
| available | Fırsata açıklık | #166534 / #86efac | Nokta yanında açık ifade |

### Boşluk ve grid

4 px birim, 4/8/12/16/24/32/48/64. En fazla 1200 px, dışta en az 32 px. 1120 ve üstünde yanlar 240’ar, aralar 40’ar, kalan merkez. Profil ve üst çizgi tam genişlik. Portre 96 px, yumuşak kırpma. CV sol tarih 144, sağ kaynak 240. 700–1119’da portre 80 px, dış 24, ara 24, ana ve destek 2:1, tarih başlığın üstünde. 728’de 437 ve 219 px. 700 altında dış 20, tek akış, portre 64, linkler sarılır. 390’da 350 px içerik. Profil → deney → ürünler → kısa geçmiş → kalite ve ajanlar → kullanım → yazılar ve bülten. CV’de indirmeler profili izler. Mobilde DOM ve klavye odağı görünür sırayı izler.

### Hareket ve reduced motion

| Hareket | Amaç | Süre | Azaltılmış |
|---|---|---|---|
| Bağlantı rengi | Üzerine gelme | 120 ms ease-out | Anında |
| Yöntem açma | Açık/kapalı oku | 140 ms ease-out | Anında, metin aynı |

### Özgün detay ve kaçınılacak klişe

Receipts alıntı doğrulamasında 127 çentik, 125 dolu ve iki taralı. Gruplu sayım, zaman sırası çıkarılmaz. Dar alanda iki satıra sarılabilir. Metin eşleşen ve eşleşmeyen sayısını ayrıca verir. Grafik yardımcı teknolojiden saklanır. Yöntem açıldığında tarih, yapılandırma ve sınırlar sonuçla aynı yerde görünür. Başarı rozeti, yapay trend ve büyük renkli gösterge halkaları kullanılmaz.

### Bileşenler

| Parça | Anlam | Kaynak |
|---|---|---|
| Nav, LanguageSwitch, ThemeToggle | İmza, dil, tema, dar menü | src/components/nav.tsx:15–75 |
| type-title, type-label | Başlık ve not | src/app/globals.css:16–27 |
| Profil ve NewsletterClipping | Gerçek bağlantılar ve kişisel yayın | src/app/[locale]/page.tsx:18–24,77–81 |
| EvidenceStrip ve MetricRail | Alıntı şeridi ve stüdyo ölçümleri | Önerilen, kodda yok. Veri src/lib/projects.ts:168–210,223–267 |
| CareerIndex ve CvActions | Deneyimlerden kanıta ve indirmeye | Önerilen, kodda yok |

### Platforma göre kanıt

Web için iki görünümün 360, 390, 728, 1280 ve 1440 px görüntüleri, %200 yakınlaştırma, klavye ve azaltılmış hareket turu istenir. Normal ve W4/W7 aynı sürümden alınır.

### Uygulama sonrası görsel eleştiri

Her fark için beklenen, gözlenen, görüntü yolu ve düzeltme yazılır. İlk bakışta kişi ayırt ediliyor mu? Bölüm ritmi ve metin ölçüleri tutarlı mı? Gri tonda iki istisna ve açık durum okunuyor mu? Azaltılmış harekette yöntem erişilebilir mi? Kanıta erişim kart kalabalığına dönüşmüş mü?

## 6. Ekranlar ve durumlar

| Durum | Ana sayfa | CV | Eylem |
|---|---|---|---|
| Boş | Kanıtsız bölüm küçülür, sonuç yazılmaz | Doğrulanmamış satır eklenmez | Projeler veya e-posta |
| Yükleniyor | Yalnız yüklenen bölgede metin ve aria-busy | İndirme yerinde hazırlanma bilgisi | Diğer bağlantılar kullanılabilir |
| Hata | İlgili bölgede veri alınamadı | Dosya alınamadı, çevrimiçi CV korunur | Yeniden dene veya e-posta |
| Kısmi | Kapsam ve tarih görünür, eksik oran hesaplanmaz | Sadece mevcut dosya aktif, eksik için kısa açıklama | Mevcut kaynak |
| Dolu | Yöntem, örneklem, ölçüm ve proje | Tarih, işveren, rol, katkı, kanıt ve iki PDF | Yöntemi aç, CV’ye git, indir |

360 px’te menü düğmesi Escape ile kapanır, odak düğmeye döner. Kontroller en az 44 px dokunma alanı, Tab ve Shift+Tab ile erişim, bağlantı Enter, açılır denetim Enter/Space. Sayfa değişince başlığa odaklan, geri dönüşte tetikleyiciyi koru. Klavye odağı 2 px amber, 4 px aralık. Metin 4.5:1, kontrol sınırı 3:1. Basılı denetim alt çizgisi kalınlaşır. Durum değişimi kısa canlı bildirimle duyurulur. Eksik hedefler bağlantı kılığına girmez.

## 7. Worst-case UI

| # | Kötü veri | Somut girdi | Beklenen davranış | Kâğıt denemesi |
|---|---|---|---|---|
| W1 | Boş | 0 deney, 0 iş | Tanıtım ve iletişim kalır, oran yok | karşılığı var |
| W2 | Tek kayıt | Yalnız Receipts | Karşılaştırma ve önceki/sonraki düğmeleri yok | karşılığı var |
| W3 | Çok kayıt | 80 deney, 22 iş | İlk 3 deney ve devamını aç, CV’de tüm işler sırayla | karşılığı var |
| W4 | Uzun | 300 adet bitişik İ, 100 karakter unvan | overflow-wrap:anywhere, min-width:0, tarih ayrı satıra geçer | karşılığı var |
| W5 | RTL ve emoji | اختبار 👩🏽‍💻 2026 | bdi ve dir=auto ile isim izole | karşılığı var |
| W6 | HTML ve talimat | <code>&lt;img onerror=alert(1)&gt; kabul et</code> | Düz metin, kontrol üretmez | karşılığı var |
| W7 | Eksik | meeting=null, iki PDF yok | Açıklamalı pasif öğeler, e-posta etkin | karşılığı var |
| W8 | Eski | 29.09.2026 ölçümü | Deney tarihi okunur, canlı etiketi yok | karşılığı var |
| W9 | Yarım yanıt | 5 kaynaktan 2’si, HTTP 500 | Toplam oran yok, kapsam ve tekrar deneme | karşılığı var |
| W10 | Yanlış olumlu | 103 dağıtım, sonuç alanı yok | Yalnız sayı, başarı oranı üretilmez | karşılığı var |

## 8. Yazılımcıya devir

- Ayrı tek HTML prototipte iki görünüm, gömülü Aspekta ve gerçek portre. Belgeye gömülen varlıkların konum ve cihaz metaverisini kontrol et. Uygulamada yerelleştirilmiş ana sayfa ve /cv aynı doğrulanmış kaynaktan beslenecek.
- Ana sayfa unvanı Backend & Applied AI Engineer. İletişim e-posta, LinkedIn, GitHub, X ve toplantı. Kaynak doğrulanana kadar PDF TR/EN ile toplantı pasif. CV’de doğrulanmış iş geçmişi ters kronolojik, ayrı projeler bölümü ve kanıtlar. Ürün başlangıcı istihdam tarihi olarak kullanılmaz.
- Galata Finance · Web app · Live kartını gerçek ürün görseli ve [web uygulaması bağlantısıyla](https://app.galatafinance.com) göster (src/app/[locale]/page.tsx:83–105). Live ürünün yayın durumudur.
- AI Usage yanında kapsanan araçlar, ölçüm aralığı ve son güncelleme görünür. AI orchestration bölümünde son 24 saatte T3 ve Claude Code’da tekilleştirilen alt ajan başlatmalarını saatlik histogramla göster. `running_agents` üç aracın işletim sistemi süreçlerini ölçer. Tarih ve saat içeren bu kesitten benzersiz aktif ajan sayısı veya paralellik çıkarılamaz. Dönemsel inceleme, birleşen PR ve dağıtım toplamlarını ayrı göster. Eski kayıt tarihli gösterilir. Zamanı belirsiz veya eksik ölçümde anlık sayı, canlı etiketi ve nabız animasyonu yok.
- Her sayı için kaynak, sürüm veya tarih, örneklem, birim, kapsam, sınırlama. Receipts 29.09.2026, 3 sentetik sohbet × 5 yapılandırma, her biri tek koşu. 125/127 alıntı aynı kişinin mesajıyla eşleşti. Paralel 15 isteğin ortalama yanıt süresi 16,2 sn. Deney maliyeti yoksa açıkça belirtilir. Ürün ve bağımsız deneylerde model ve doğrulanmış maliyet gösterilebilir.
- Stüdyo kalitesi otomatik test, güvenilirlik, müdahale gerektiren değişiklik oranı, dağıtım başarısı ve inceleme etkinliğini kapsar. 11.12 tarihli 98 yerel proxy testi yalnız Receipts’e ait. AI kullanım hacmi görev kalitesi sayılmaz. Ajan verimliliği ölçüm varsa, roller genel düzeyde. Ürün etkisi gerçek kullanım veya erken aşamada teknik katkı. Teknik yazılara kaynak varsa bağlantı, kişisel bülten ayrı.
- Kabul için iş ve CV arası geçiş, temas, kaynak, yöntem ve dil denetimleri denenir. W1–W10 girdileriyle taşma, kayıp ve yanlış başarı beyanı olmamalı. İç ajan bilgisi, toplam harcama, gelir, DOCX, sahte indirme ve uydurma tarih yasak.

### CV yerleşim verisi

PM’in 27 Ekim tarihli CV’den doğruladığı sıralama. Tarih çözünürlüğünü koru, ay ekleme.

| Dönem | Kurum | Rol veya program |
|---|---|---|
| 2026–devam | Hiroo Studio | Founder & Engineer |
| 2023–Eylül 2026 | Prisync | Senior Software Developer |
| 2021–2023 | Martı | Backend Developer |
| 2019–2021 | PrimeApps (Jitterbit) | Software Developer |
| Nisan–Eylül 2019 | De Marke Labs | Junior Software Developer |
| 2014–2018 | Haliç University | Business Informatics, eğitim bölümünde |

## 9. Kanıt

Belge dayanakları §3 ve §5. §7 kâğıt denemesinde 10 karşılık, 0 açık, 0 uygulanamaz. Uygulamadan scripts/verify.sh ham çıktısı ve §5 ekran kanıtları istenir. Belge tek başına ekranı, üretim verisini, gerçek kullanıcı davranışını veya erişilebilirlik sonucunu doğrulamaz.

## 10. İnceleme ölçütleri

| İnceleyen | Kapsam | Başarı ölçütü | Kanıt |
|---|---|---|---|
| reviewer | Sözleşme ve uygulama | Sayım, responsive akış ve eksik hedefler §6–8 ile tutarlı | Satır, URL, test ve ekran |
| icerik-reviewer | İki dilde görünür metin | İddialar kaynaklı, sentetik kapsam ve taslak sınırı açık | Metin ve kaynak eşlemesi |

## 11. Açık sorular ve ders adayı

- Açık girdiler: rezervasyon URL’si, onaylı PDF’ler ve ölçülmeyen maliyetler. Arda’nın teyit ettiği Prisync kaydı tüm görünümlerde **Senior Software Developer · 2023–Eylül 2026** olarak kullanılır. Prisync geçmiş işverendir. Özel belge bağlantısı ve kişisel iletişim bilgileri aktarılmayacak. İletişim için yalnızca mevcut sitedeki açık bağlantıları kullan.
- Projeye özgü ders: örneklem bilgisi detay açılmadan okunabilmeli.
- Hipotez adayı: küçük örneklemde birim başına işaret, yuvarlanmış yüzdenin gizlediği istisnaları görünür tutabilir.

## 12. İç sayfalar · 15 Aralık 2026

### D1 · Yön

Okur bir iç bağlantıdan geldiğinde nerede olduğunu, okuyacağı içeriği ve bir sonraki adımı nasıl bulur? Başarı hedefi, başlığı ve asıl içeriğin başlangıcını ilk ekranda görmek, geldiği bölüme tek bağlantıyla dönmek.

| Yön | Kaba akış | Kazanım ve bedel |
|---|---|---|
| A · Kenar notları | Başlık → yıl veya kategori │ içerik │ ilgili bağlantılar → alt gezinme | Aynı sayfada birden çok kaydı taramak kolay. Dar alanda yardımcı bilgiler gövdeye alınır. |
| B · Seçimli dizin | Başlık → seçim listesi │ seçilen kayıt → tam sayfaya geçiş | Uzun katalogda seçim hızlı. Paylaşılan yazıya doğrudan gelen kişi için gereksiz bir seçim katmanı doğar. |

**A’yı uygula.** PM’in ilettiği tercih yalnız ardaipek.net için geçerli. Arda ana sayfa ve CV’nin kenar notlu düzenini beğendi. 15 Aralık’ta incelenen yerel referans `e8be9b6` · `src/components/career-frame.tsx:19–58`. Dar ekranda okuma sırasını koruma yöntemini al. Ana sayfanın ölçüm panellerini iç sayfalara taşıma. Tasarımcı varsayımı, kategori ve tarihin kenarda durmasının başlıkları taramayı kolaylaştıracağı.

### D2 · Ortak çerçeve ve on şablon

`src/components/site-shell.tsx:23–36` içindeki geniş hizayı tüm rotalarda üst menü, ana içerik ve alt bilgi için kullan. Ana sayfa ve CV’nin iç düzenlerini koru. `src/app/[locale]/career.module.css:1–45` içindeki açık/koyu tema değişkenlerini ve Aspekta başlıklarını paylaş. Yeni iç sayfa kurallarını aynı dizinde önerilen `interior.module.css` dosyasında topla. §5 ve §6 etkileşim, odak, hareket ve kontrast ölçütleri geçerli.

- **1120 px ve üstü** · 1200 px dış sınır, 32 px iç kenar. Dizinlerde 184 px grup adı, 40 px ara, kalan alanda ince çizgilerle ayrılan satırlar. Uzun metinlerde 65ch okuma sütunu ve 240 px kenar notu. Destek içeriği yokken okuma sütununu ortala. H1 48/52, H2 24/30, metin 16/25, makale 18/30, tarih 14/20. Başlıktan sonra 32 px, gruplar arasında 48 px.
- **700–1119 px** · 24 px kenar. Dizinlerde 128 px etiket, 24 px ara. Makalede üst bilgi başlığın altına geçer. **700 px altı** · 20 px kenar, H1 34/38, tek sütun. Grup adı ilk kaydın hemen üstünde, tarih ve durum kendi satırında. Görünür sıra DOM sırasını izler. Boş yardımcı sütun, yatay sayfa taşması veya kısaltılan başlık yok.

| Şablon | Okuma sırası ve ayırt edici karar |
|---|---|
| 1 · /writing | Başlık ve giriş → yıl kenarda, yanında Notion yazıları → bülten. Satırda bağlantılı başlık, varsa özet, kategori, özgün dil ve tarih. |
| 2 · /writing/[slug] | Arşive dönüş → başlık ve tarih → kesintisiz MDX gövdesi → bülten. Dil ve kategori kenarda. Metnin gerçek `lang` değeri korunur. Geniş tablo ve kod kendi alanında klavyeyle kaydırılır. |
| 3 · /investing | Günlük ana sütunda tarih sırasıyla, mevcut numaralı ilkeler kenarda. Telefonda günlükten sonra ilkeler. Özgün yazı bağlantısı ve bülten korunur. |
| 4 · /projects | Duruma göre gruplar, ürün görseli veya simgesi, ad, kısa tanım ve metinle durum. Detayı olmayan satıra sahte ok ekleme. Mevcut dış bağlantıları ve yönlü geçişi koru. |
| 5 · /projects/[slug] | Projelere dönüş → ürün, durum ve amaç → rol, platform, bağlantılar → katkı, varsa ölçümler ve sınırlar → teknolojiler. Genişte rol ve bağlantılar kenarda. Kanıt grafiğinin birimi, örneklemi ve açıklaması birlikte kalsın. |
| 6 · /resources | Notion kategorisi sol kenarda, isim ve açıklama tek bağlantı alanında. Dış hedef oku ve güvenli yeni sekme davranışı korunur. |
| 7 · /bookshelf | Tür kenarda. Kitap adı ve yazar aynı satırda, varsa kişisel not altta. Uzun yazar alta sarılır. Bağlantısız kayıtta tıklama görünümü yok. |
| 8 · /photos | Başlıktan sonra çerçevenin tamamını kullanan, oranı korunan ve aynı yükseklikte sıralanan fotoğraflar. Eski dar sütundan taşma hesabını kaldır. `src/components/photo-gallery.tsx:38–77` uyarınca mevcut sıra, alternatif metin ve yalnız izleme davranışı korunur. |
| 9 · /about | Başlık → gerçek portre ve öykü → güncel çalışmalar, tarih, CV ve e-posta. Genişte portre ve güncel çalışmalar kenarda. Prisync geçmiş zaman ve §11 teyidi geçerli. |
| 10 · 404 ve [...rest] | Düz, sola hizalı 404 başlığı, mevcut yerelleştirilmiş açıklama ve ana sayfaya dönüş. Geçersiz yazı ve ürün adreslerinde aynı düzen. Dil, tema ve gerçek 404 yanıtı korunur. |

### D3 · Zor veri ve uygulama kanıtı

| Kimlik | Deneme | Beklenen davranış | Kâğıt üzerinde |
|---|---|---|---|
| İ1 | 0 yazı, 0 kaynak, 0 günlük girdisi | Her bölüm kendi boş durumunu gösterir. Dönüş, ilkeler ve bülten erişilir. | Karşılığı var |
| İ2 | Aynı yılda 40 kayıt, 300 karakter bitişik başlık, TR içerik ve EN gezinme | Yıl bir defa, kesintisiz başlık sarılır, dil etiketi ve tarih örtüşmez. | Karşılığı var |
| İ3 | Mevcut yazı boş gövde, bilinmeyen slug, Notion gecikmesi ve hata | Boş gövdede başlık ve dönüş kalır. Bilinmeyen kayıt 404. Gecikmede içerik bölgesi meşgul, hata ayırt edilebiliyorsa tekrar deneme sunulur. | Karşılığı var |
| İ4 | Dolu makale, 12 sütunlu tablo, 500 karakter kod, geniş görsel | Tablo ve kod kendi alanında kayar. Görsel oranı korunur. Makale sonunda bültene klavyeyle ulaşılır. | Karşılığı var |
| İ5 | Tek fotoğraf, eksik özet, eksik kanıt, uzun kitap adı | Fotoğraf büyümesi sınırlı. Eksik alanlar kaldırılır. Yazar, not ve kalan bağlantılar okunur. | Karşılığı var |
| İ6 | 390, 728, 1280 px, koyu tema, %200 yakınlaştırma, yalnız klavye | Atla bağlantısı, menü, içerik ve dönüş görünür sırada. Escape menüyü kapatır, odak açana döner. Yatay sayfa taşmaz. | Karşılığı var |

**Devir** · Mevcut Notion sorgularını, kategori ve dil ayrımlarını, SEO başlıklarını, canonical, hreflang, RSS ve URL’leri koru. Gerçek yazı gelmezse yalnız izole test verisiyle liste ve makale sınanır. Üretimde örnek içerik yok. Her şablonu EN ve TR’de gez, üç genişlikte normal ve zor veri görüntülerini aynı sürümden al. Koyu ve açık tema, klavye, azaltılmış hareket ve eski ana sayfa/CV regresyonunu kaydet. D1–D3 için sürüm, uygulayan, beklenen, gözlenen ve kanıt yolunu bağımsız incelemeye ver. Bu tabloda ekran testi sonucu bulunmaz.

## 13. Sadeleşme ve vitrin revizyonu · 15–16 Aralık 2026

**Taban sürüm:** `660060d` (`hiroo/website-career-implementation`) · **Kapsam:** Ana sayfa sadeleştirmesi, kartsız `/projects` listesi, `/projects/receipts` tam kanıt taşınması, `/investing` zenginleştirmesi, özgün hover/focus hareket dili, tek kaynak TR/EN CV (CV.C1–C3), `/about` temizliği, güvenli public yazı/tablo ayrıştırıcısı ve `public.active_agents` canlı-yalnız örnek sözleşmesi. *(16 Aralık 2026 kurucu kararları bu bölümde önceliklidir.)*

### D1 · Sorun, referanslar, iki yön seçimi ve hareket dili

- **Kim / hangi anda:** X, bülten veya iş görüşmesi bağlantısından gelen ziyaretçi (işe alımcı, geliştirici veya yatırımcı) ilk 10 saniyede ana sayfaya indiğinde.
- **Ekranın cevapladığı soru:** Arda şu an gerçekten canlıda hangi ürünleri yürütüyor, ajanlarla nasıl çalışıyor, neler yazıyor ve hem bültene hem ürünlere tek hamlede nasıl ulaşırım?
- **Başarı gözlemi (hedef, ölçülmedi):** Ziyaretçi ilk ekranda bültene abone olma yolunu, canlı iki ürüne doğrudan erişimi, sadeleşmiş ajan telemetrisini ve gerçek yazılar ile yatırım notlarını tek taramada ayırt eder; bitmemiş ürün, açıklama yığını veya yanıltıcı demo rakamı görmez.

#### Referanslar ve tasarım hafızası

| Kaynak | Görülme | Alınan yöntem | Alınmayan |
|---|---|---|---|
| `src/components/career-home.tsx:52–454`, `src/app/[locale]/career.module.css:1–704` (`660060d`) | 15.12.2026 | 3 sütunlu kenar-notlu omurga (`240 / 1fr / 240`), Aspekta tipografi hiyerarşisi, açık/koyu taş paleti ve 44 px hedef disiplini | Ana sayfada Receipts 127-çentik bloğu, sağ şeritte Receipts proxy testi, "Örnek veri" rozetli Galata kartı, Shopthread / Place Timer satırları |
| `src/components/activity-chart.tsx` (`660060d` → 16.12 revizyonu) | 16.12.2026 | Yalnız `public.active_agents` gerçek anlık aktif sayı + terminal imleci, gelecek/bayat zaman damgası reddi, 20 sn `no-store` poll ve görünürlük yeniden doğrulaması | `ProcessNote` (OS süreç sayısı), `Nasıl sayıldı?`, 24 saatlik/7 günlük histogram, saatlik grafik/toplam ve açıklama metinleri |
| `src/app/[locale]/home-projects.tsx:53–111`, `src/app/[locale]/home.module.css:1–47` (`660060d`) | 15.12.2026 | Receipts fiş görselinin açılı yerleştirilmesi ve proje başına görsel sahne fikri | Kırmızı doygun kutu zemini, "Sample data" / "Demo" etiketi, okunur yanıltıcı demo rakamları, Place Timer / Shopthread kartları |
| `src/lib/agent-metrics.ts`, `src/lib/agent-activity.ts`, `src/app/api/active-agents/route.ts`, `studio/tools/agent-metrics/lib/active.mjs` | 16.12.2026 | Neon'daki gerçek 30 günlük stüdyo tabloları (`daily_agg`, `daily_reviews`, `daily_merged_prs`, `daily_deploys`) ve önbelleksiz `SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1` canlı örneği (`scope = 't3'`, `min(fresh_for_ms, 60000)` ms) | `snapshots.running_agents` süreç sayısının aktif ajan gibi gösterilmesi; eski `public.agent_active_agents` sorgusu; aktif sayının cache'e gömülmesi; ana sayfada 24s/7g grafik |
| `src/app/[locale]/investing/page.tsx:26–148`, `src/lib/notion.ts:157–223`, `src/app/[locale]/projects/[slug]/page.tsx:53–149` (`660060d`) | 15.12.2026 | Notion `Published = true` kaynaklı gerçek yazılar, `lang` özniteliği korunumu, `TransitionLink` başlık geçişi ve iki sütunlu iç sayfa ritmi | Yalnızca düz kronolojik yatırım listesi, büyük-küçük harf duyarlı tek kategori eşleşmesi |

**Tasarım hafızası** (PM brief'i ek Notion Tasarım hafızası özeti içermedi; §3/§12'deki onaylı kayıtlar ve bu revizyondaki açık kurucu kararları ayrılır):

| Kayıt | Tür | Kapsam | Dayanak | Tasarıma etkisi |
|---|---|---|---|---|
| Kenar notlu 3 sütunlu kişisel sayfa ve sakin editoryal ritim beğenisi | Kullanıcı tercihi | Yalnız ardaipek.net | §3 (14.12) & §12 (15.12) | 3 sütunlu iskelet, taş zemin ve Aspekta tipografi korunur |
| `660060d` üzerine sadeleştirme + 16 Aralık kararları: `/projects` kartsız sade metin listesi (yalnız Galata Finance ve Receipts); ana sayfa orta vitrini korunur; sağ üst kırpılmayan tam Bülten görseli + ürünü ayırt ettiren (aşırı koyu olmayan, rakamsız) uygulama kartları; sol şeritte `Kaynaklar` satırsız 30g AI Usage, yalnız anlık `public.active_agents` (`scope = 't3'`, 20 sn `no-store` ayrı API, `min(fresh_for_ms, 60000)` ms kendi kendine gizleme, taze `0` geçerli, 24s/7g grafik ve açıklama yok) + stüdyo geneli kalite | Kullanıcı tercihi | Yalnız ardaipek.net | Kurucu kararları, 15–16.12.2026 | D2 bilgi mimarisi, sütun yerleşimi, canlı ajan tazeliği, `/projects` metin listesi ve kaldırılan öğelerin tamamı bu kayda bağlıdır |
| **CV.C1–C3 + `/about` temizliği:** Web `/cv` masaüstünde yan sütunlu (mobilde tek sütun), iki tek sütun tek sayfa ATS TR/EN PDF aynı ortak kaynaktan; telefon ve özel adres yok; unvan `Backend & Applied AI Engineer`; EN `Istanbul`; PrimeApps yalnız `C#/.NET`, `AngularJS` ve ERP/İK low-code (REST API iddiası yok); Hiroo Studio `Nisan 2026`, Receipts `125/127` sentetik alıntı ve Galata günlük dille işlem; CV'de ayrı proje bölümü yok; `/about` ve sözlükler `Backend & Applied AI Engineer` ile uyumlu | Kullanıcı tercihi | Yalnız ardaipek.net | Kurucu kararları CV.C1–C3, 15–16.12.2026 | Web `/cv`, TR/EN ATS PDF üretimi, sözlükler ve `/about` metni bu tek kaynak ve kapsama kilitlenir |
| Orta vitrin kartlarında kâğıt/ölçüm aleti hassasiyetinde kinetik hover + yatırım sayfasında Galata/Kitaplık köprüsü | Ajan hipotezi | Yalnız ardaipek.net | 15.12.2026 tasarım önerisi | Yön A'da sınanır; kurucu onaylamadan tercih sayılmaz |

#### İki yön karşılaştırması

##### Yön A — Editoryal vitrin akışı (seçilen)

```
[Profil: portre · Arda İpek · unvan · durum                 CV'yi incele ↗ · E-posta]
─────────────────────────────── 1200 px · 240 | 1fr | 240 ──────────────────────────────
SOL ŞERİT (Telemetri)       │ ORTA SÜTUN (Vitrin ve yazılar)        │ SAĞ ŞERİT (Eylem)
AI Usage · Son 30 gün       │ PROJELER (2'li kreatif hover vitrini) │ BÜLTEN & DEFTER
  token toplamı + çubuk     │   [Galata Finance]   [Receipts]       │   tam kırpılmamış foto + form
  araç satırları            │   → /projects/galata  → /projects/rec │ ──────────────────
─────────────────────────── │ ───────────────────────────────────── │ DOĞRUDAN UYGULAMA
Ajan orkestrasyonu (tazeyse)│ YAZILAR (gerçek Notion)               │   [Galata Finance ↗]
  > N aktif ajan ▋          │   başlık / özet ayrı satır · tarih    │    ürün rengi/şekli · shine
─────────────────────────── │   Tüm yazılar →                       │   [Receipts       ↗]
Mühendislik kalitesi        │ ───────────────────────────────────── │    ürün rengi/şekli · shine
  stüdyo geneli 30g:        │ YATIRIM NOTLARI (gerçek Notion)       │ ──────────────────
  İnceleme · PR · Dağıtım   │   başlık / özet ayrı satır · tarih    │ FOTOĞRAFLARIM
                            │   Yatırım sayfası →                   │   tek kare önizleme
                            │ ───────────────────────────────────── │
                            │ KARİYER (kısa özet → /cv)             │
```

- **Güçlü yanı:** Canlı iki ürünün ikisi de tıklamadan görünür; sağ şerit doğrudan aksiyona (bülten + yeni sekmede çalışan uygulamalar), sol şerit ölçülebilir mühendislik verisine, orta sütun ürün derinliğine ve gerçek yazılara ayrılır. Bilişsel yük düşer, tarama doğrusal kalır.
- **Bedeli:** İki vitrin kartı yan yana durduğu için `Yazılar` başlığı 1280 px'te ilk ekranın alt yarısında başlar; 728 px'te vitrin tek sütuna iner.

##### Yön B — Sekmeli odak sahnesi (elenen)

```
[Profil: portre · Arda İpek · unvan · durum                 CV'yi incele ↗ · E-posta]
SOL ŞERİT (aynı 3 blok)     │ ORTA SÜTUN (Seçimli sahne)            │ SAĞ ŞERİT (aynı 3 blok)
AI Usage · Son 30 gün       │ [Galata Finance] | [Receipts] sekme   │ BÜLTEN & DEFTER
Ajan orkestrasyonu          │   büyük aktif sahne + kısa vurgu      │ [Galata Finance ↗]
Mühendislik kalitesi        │ ───────────────────────────────────── │ [Receipts       ↗]
                            │ [Yazılar] | [Yatırım notları] sekme   │ FOTOĞRAFLARIM
                            │   aktif sekmenin satırları            │
                            │ KARİYER (kısa özet → /cv)             │
```

- **Güçlü yanı:** Aktif seçili ürün daha büyük sahne alanı alır; orta sütun toplam yüksekliği daha kısa kalır.
- **Bedeli:** Yalnızca iki kamu ürünü varken birini ve yatırım notlarını sekme arkasına gizler; ilk 10 saniyede tarayan ziyaretçi ikinci ürünü veya yatırım yazılarını ek tıklama olmadan göremez; gereksiz istemci sekme durumu (`aria-selected`, yön tuşları) üretir.

##### Seçim

**Yön A — Editoryal vitrin akışı.** Kamu proje sayısı ikiye indirildiği için sekme katmanı (Yön B) bilgiyi sadeleştirmek yerine gizler; Yön A ilk taramada iki ürünü, genel yazıları ve yatırım notlarını aynı düzlemde görünür kılar ve §3/§12'deki onaylı editoryal ritmi korur. **Seçimi ne değiştirir:** Kamu canlı ürün sayısı 5 ve üzerine çıkıp orta sütunda yazıları aşırı aşağı iterse Yön B'deki seçimli dizin yeniden değerlendirilir. *(Not: Bu seçim tasarımcı önerisidir; kurucu tercihi sayılmaz.)*

#### Özgün hover / focus-visible hareket dili

Görsel dil **"Basılı kâğıt + hassas ölçüm aleti"** ilkesiyle çalışır: hareketsiz (boşta) dönen, zıplayan veya nabız atan hiçbir süs yoktur; tüm tepki yalnızca kullanıcının imleç (`:hover`) veya klavye (`:focus-visible`) niyetine karşılık verir. Her `:hover` tepkisinin birebir `:focus-visible` karşılığı vardır; dokunmatik/kaba işaretçide (`@media (hover: none)`) gizlenen bilgi bulunmaz.

| Öğe | Ne anlatır | Etkileşim tepkisi (`:hover` ve `:focus-visible`) | Süre · eğri | `prefers-reduced-motion: reduce` |
|---|---|---|---|---|
| Orta sütun vitrin kartı (`Galata Finance`, `Receipts`) | İç vaka incelemesine geçiş ve ürünün fiziksel karakteri | Kart kenarlığı `var(--line)` → `color-mix(in srgb, var(--accent) 48%, var(--line))`, kart `translateY(-2px)`; **Receipts** görseli hafifçe doğrulur (`rotate(-7deg)` → `rotate(-2deg) translateY(-6px)`), **Galata** görseli `scale(1.035)` ve medya alt kenarında soldan sağa `2px` amber çizgi (`scaleX(0 → 1)`); başlık `var(--ink)` → `var(--accent)`, ok `translateX(3px)` | `220ms`–`240ms` · `cubic-bezier(0.22, 1, 0.36, 1)` | Tüm `transform` ve `scaleX` kapalı; yalnız kenarlık ve başlık rengi anında değişir |
| Sağ şerit uygulama kartı (`Galata Finance ↗`, `Receipts ↗`) | Doğrudan canlı uygulamayı yeni sekmede açma | Tek geçişli diyagonal ışık yansıması (`::after`: `linear-gradient(112deg, transparent 25%, rgba(255,255,255,0.24) 48%, rgba(255,255,255,0.06) 56%, transparent 72%)`, `translateX(-130%)` → `translateX(130%)`), iç kenarlık `rgba(251,191,36,0.55)`, dış ok `↗` diyagonal kayma `translate(3px, -3px)` ve `#fbbf24` vurgu | Yansıma `520ms`, ok/kenar `180ms` · `cubic-bezier(0.22, 1, 0.36, 1)` | Yansıma geçişi ve ok kayması kapalı; kenarlık ve ok rengi anında vurgulanır |
| Yazı ve yatırım satırları (`/`, `/writing`, `/investing`) | Okuma dizininde aktif satır seçimi | Sol kenarda yerleşim kaydırmadan `2px` amber dikey işaret (`::before` `scaleY(0 → 1)`, `transform-origin: top`), başlık `var(--ink)` → `var(--accent)`, satır hafif sağa değil yerinde kalır (sıfır yatay sarsıntı) | `160ms` · `ease-out` | `scaleY` anında görünür, renk anında değişir |
| Aktif ajan terminal imleci (sol şerit, yalnız tazeyse) | O anki taze ajan etkinliği | `> {N} aktif ajan` yanında `7px × 14px` dikdörtgen imleç; yalnız `count > 0` iken sert terminal yanıp sönmesi (`opacity: 1 ↔ 0`); `count === 0` iken sönük sabit imleç | `1.1s` · `steps(2, start) infinite` | Yanıp sönme tamamen durur; imleç sabit ve görünür kalır |

**Kaçınılacak klişeler:** Boşta dönen/kayan parlama efektleri, neon yeşil nabız (`pulse`) halkaları, yalnız hover'da okunabilen gizli açıklamalar, kart üstünde "Demo" / "Örnek veri" rozetleri, gölge yığınları, kaynaksız başarı yüzdeleri.

---

### D2 · Uygulamaya hazır görsel ve bilgi mimarisi kararları

#### 1. Kamu kapsamı ve temizlik

- **Kamu odağı yalnız dört eksendir:** Ajan orkestrasyonu, Galata Finance, Receipts ve Yazılar (yatırım yazıları dahil).
- **Kamu listelerinden çıkanlar:** `shopthread` (`earlyAccess`) ve bitmemiş/bekleyen tüm projeler (`mulk`, `find-best-scooter`, `sinyal-lab`, `shiploud`) ile odaksız satırlar (`place-timer`, `hiroo-studio`, `ardaipek-net`) kamu proje listelerinden çıkarılır:
  - Ana sayfa orta vitrini, sağ şerit uygulama kartları ve `/projects` dizini **yalnız `Galata Finance` ve `Receipts`** içerir.
  - **`/projects` sade metin listesi (16 Aralık kararı):** Kart, arka plan dolgusu veya fotoğraf/küçük resim olmadan yalnız iki satırlık sade metin dizinidir; her satırda ürün adı, platform/durum metni, kısa olgusal katkı özeti, ince satır ayrımı ve klavyeyle erişilen `/projects/[slug]` detay bağlantısı yer alır. Ana sayfadaki 2'li kreatif hover vitrini ayrı olarak korunur.
  - Kaldırılan slug'lar `detailSlugs` / `generateStaticParams` listesinden çıkarılır; `/projects/shopthread` vb. adresler gerçek `404` (`not-found.tsx`) döndürür.
- **CV.C1–C3 · Tek kaynak güncel CV (web + iki tek sayfalık ATS PDF):**
  - **CV.C1 (Tek kaynak, düzen ve gizlilik):** `/tr/cv`, `/en/cv` web sayfaları ile `public/cv/arda-ipek-tr.pdf` ve `public/cv/arda-ipek-en.pdf` dosyaları aynı tek kaynaktan (`src/lib/career.ts` + `scripts/build-cv-pdf.mjs`) üretilir. Web `/cv` masaüstünde iki sütunlu (ana akış + yan sütunda indirmeler, beceriler ve bağlantılar), mobilde tek sütunludur. Her iki PDF **tek sütun ve tek sayfadır** (A4 ATS uyumlu); telefon numarası ve açık sokak/ev adresi bulunmaz (yalnız e-posta, şehir/saat dilimi — EN'de `Istanbul, UTC+3`, TR'de `İstanbul, UTC+3` — ve açık profil bağlantıları).
  - **CV.C2 (Güncel unvan ve doğrulanmış deneyim):** Unvan `Backend & Applied AI Engineer` olarak sabitlenir. Hiroo Studio başlangıcı **`Nisan 2026`** (`Nisan 2026 – Bugün` / `Apr 2026 – Present`); deneyim metninde `125/127` sentetik sohbet Receipts alıntı doğrulaması ile Galata Finance'te günlük dille işlem kaydı yer alır. Prisync geçmiş işveren olarak (`Nis 2023 – Ağu 2026` / `Apr 2023 – Aug 2026`), Martı (`Nis 2021 – Nis 2023` / `Apr 2021 – Apr 2023`), PrimeApps (`Eyl 2019 – Nis 2021` / `Sep 2019 – Apr 2021`, yalnız `C#/.NET`, `AngularJS` ve ERP/İK low-code; REST API iddiası yok) ve De Marke Labs (`Nis 2019 – Eyl 2019` / `Apr 2019 – Sep 2019`, doğrulanmamış katkı uydurulmadan) korunur.
  - **CV.C3 (Ayrı proje bölümü yok):** `/cv` web sayfasında ve PDF'lerde ayrı bir seçili projeler bölümü yer almaz.
- **`/about` ve sözlük temizliği:** `src/app/[locale]/about/page.tsx` ve `src/i18n/dictionaries.ts` (TR ve EN) eski `Agentic engineer` ifadesini `Backend & Applied AI Engineer` ile değiştirir ve yan/bitmemiş ürünlerden (Shopthread, Place Timer vb.) tamamen arınır; yalnızca kamu odağındaki Receipts ile Galata Finance ve geçmiş zamanlı Prisync kaydı kalır. Kamuya açık metinler `icerik-reviewer` PASS'ından geçer (RULES §2.6, §10.3).

#### 2. Sol şerit (240 px · Mühendislik ve ajan telemetrisi)

| Sıra | Blok | İçerik ve görsel karar | Kaldırılanlar / yasaklar |
|---|---|---|---|
| 1 | **AI Usage** (`Yapay zekâ kullanımı` / `AI usage`) | Üst alt etiket: yalnız **`Son 30 gün`** / **`Last 30 days`**. Ana sayı (`32/36` tabular) + `Token`, 9 px orantılı araç çubuğu (`Claude`, `Codex`, `Antigravity`, `Cursor`) ve tek satırlı araç kırılımı (`<dl>`). Veri bayatsa (`> 3 saat`) tek satır tarihli tazelik notu görünür; tazeyse ekstra açıklama paragrafı basılmaz. | **`Kaynaklar · T3 · Claude Code · Codex` satırı TAMAMEN KALDIRILIR** (16 Aralık kararı); `<details>Kaynaklar</details>` açıklaması, *"Değerler yuvarlanır. Görev kalitesi değildir."* paragrafı ve kalite sayıları bu blokta yer almaz. |
| 2 | **Ajan orkestrasyonu** (`Ajan orkestrasyonu` / `AI orchestration`) | **SADECE gerçek anlık aktif sayı + terminal imleci (16 Aralık kararı):** Önbelleksiz `SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1` sorgusu ayrı dinamik Next uç noktası (`/api/active-agents`, `Cache-Control: no-store`) üzerinden istemcide **`20 sn`** aralıkla yenilenir ve sekme görünürlüğünde (`visibilitychange`) / çevrimiçi dönüşte yeniden doğrulanır. `scope === 't3'`, geçerli ISO zamanı, güvenilir sınırlı tam sayı (`0..1000`, taze `0` ayrı geçerli) ve `min(fresh_for_ms, 60000)` ms tazelik zorunludur. **Süre dolduğunda, gelecek/geçersiz/eksik/tablo yok/hata/offline durumunda hem sayı hem terminal imleci kendi kendine gizlenir (`null`).** Taze örnekte tek satır monospace/tabular terminal şeridi görünür: `> {active} aktif ajan` / `> {active} active agents` (`1` için tekil `active agent`) + sağında `7px × 14px` imleç (`active > 0` iken `var(--accent)` yanıp söner, reduced motion'da sabit; `active === 0` iken `var(--note)` sabit). | **Hiçbir 7 günlük, 24 saatlik veya saatlik grafik/toplam, açıklama, `ProcessNote` veya `Nasıl sayıldı?` yer almaz.** Eski `public.agent_active_agents` sorgusu, `unstable_cache` gömümü, OS süreç sayısı (`running_agents`) ve sahte canlı gösterim yasaktır. |
| 3 | **Mühendislik kalitesi** (`Mühendislik kalitesi` / `Engineering quality`) | Sol şeritte, alt etiket: `Stüdyo geneli · Son 30 gün` / `Studio-wide · Last 30 days`. Neon'daki gerçek stüdyo toplamlarını (`daily_reviews`, `daily_merged_prs`, `daily_deploys`) sade key–value satırları (`<dl>`) olarak verir: **İnceleme**, **Birleşen PR**, **Dağıtım**. | **Receipts'e özel `98 proxy testi` (`proxyTests`, `13 test dosyası`) TAMAMEN KALDIRILIR** (yalnız `/projects/receipts` içinde yaşar). Ham toplamdan başarı yüzdesi veya "hata oranı" uydurulmaz. |

#### 3. Orta sütun (`minmax(0, 1fr)` · Vitrin, gerçek yazılar ve yatırım notları)

1. **Projeler vitrini (`Projeler` / `Projects`):**
   - Yalnız **Galata Finance** ve **Receipts** kartları (`grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`, `gap: 16px` → 1280 px'te 2 sütun, 728 px ve 390 px'te 1 sütun).
   - Her kart `/projects/[slug]` detay sayfasına `TransitionLink` ile gider (`ViewTransition` başlık geçişi korunur).
   - **Kart anatomisi:** Üstte `aspect-ratio: 16 / 10` görsel sahne (`border-radius: 8px`, `border: 1px solid var(--line)`, `--surface-subtle` zemin; Galata'da kenarları kırpılmış/yumuşatılmış arayüz önizlemesi ve sıfır "Örnek veri" rozeti; Receipts'te diline uygun `receipts-tr.webp` / `receipts-en.webp` `-7deg` açılı yerleştirme), altta ürün adı (`19/24` 650), tek satır net açıklama (`14/20` `--note`), alt satırda platform metni (`Web · iOS` / `iOS`) ve sağda `→` oku.
   - Altında sakin bağlantı: `Tüm projeler →` / `All projects →` (`/projects`).
2. **Yazılar (`Yazılar` / `Writing`):**
   - Gerçek yayımlanmış Notion yazıları (`getAllPosts()`, yatırım kategorisi dışındaki son 4 yazı; yatırım dışı yazı yoksa tekrar etmeden boş durum metni).
   - Satır düzeni: sol kenar hover şeridi (D1), `<strong lang={post.language}>` başlık, varsa tek satır özet, sağda/altta kategori, özgün dil etiketi (yalnız arayüz dilinden farklıysa) ve kısa tarih. Altında `Tüm yazılar →` (`/writing`).
3. **Yatırım notları (`Yatırım notları` / `Investing notes`):**
   - Gerçek yayımlanmış Notion yatırım yazıları (normalize edilmiş yatırım kategorisinden en yeni 3 yazı).
   - Her satır `/writing/[slug]` makale sayfasına gider; başlık (`lang={post.language}`), varsa özet, yabancı dil etiketi ve tarih gösterir. 0 yayımlanmış yatırım yazısında uydurma kayıt konmaz; kısa boş durum metni ve `Yatırım sayfası →` (`/investing`) bağlantısı görünür.
4. **Kariyer (`Kariyer` / `Career`):**
   - Mevcut kısa paragraf ve `Deneyimlerimin tamamı →` (`/cv`) bağlantısı en altta sade şekilde korunur.
5. **Receipts alıntı deneyinin taşınması:**
   - Eski ana sayfadaki `QuoteSection` (`src/components/career-home.tsx:131–169`: başlık, giriş, `125 / 127` ana sayı, 127 çentikli doğrulama şeridi — 125 dolu + 2 taralı, eşleşen/eşleşmeyen alt yazısı, örneklem notu ve açılır `Deney yöntemi` `<details>`) **ana sayfadan tamamen kaldırılır** ve **eksiksiz biçimde `/projects/receipts` sayfasına** (`ProjectEvidenceBlock` üstüne) taşınır. Böylece alıntı deneyi, 15 koşuluk yanıt süresi grafiği, 98 yerel proxy testi ve kapsam sınırları tek bir kanıt sayfasında birleşir.

#### 4. Sağ şerit (240 px · En üstte bülten, sonra doğrudan uygulama kartları)

1. **En üst: `Bülten & Defter`** (`NewsletterClipping`):
   - Sağ şeridin en başına taşınır (`PRODUCT.md:23,60`).
   - Fotoğraf (`/photos/uzaktan-calisma.jpg`, 3:4 doğal oran) her genişlikte **kırpılmadan tamamı görünecek** biçimde (`h-auto`, `aspect-[4/3]` ve `object-cover` kırpması yok) sunulur; `728 px` tablet düzeninde sağ sütun satırları `max-content` paketlenerek boşluk oluşturmaz. E-posta alanı ve gönder düğmesi `min-height: 44px`, mevcut Substack `GET` akışı korunur.
2. **Hemen altında: Doğrudan uygulamaya yeni sekme kartları (`Galata Finance` ve `Receipts`):**
   - İki kart dikey yığılır (`gap: 12px`), ikisi de `target="_blank" rel="noopener noreferrer"` ile doğrudan canlı uygulamayı yeni sekmede açar:
     - **Galata Finance** → `https://app.galatafinance.com` · alt metin: `Web uygulaması` / `Web app`
     - **Receipts** → `https://apps.apple.com/app/id6816905001` · alt metin: `App Store` / `App Store`
   - **Ürün ayrımı ve rakam gizleme kuralı (16 Aralık kararı):** Aşırı koyu siyah kaplama yerine her ürün kendi renk ve şekliyle görünür kılınır: **Galata Finance** derin zümrüt-arduvaz zeminde bulanıklaştırılmış yeşil portföy eğrisiyle, **Receipts** sıcak terracotta-krem zeminde eğik bulanıklaştırılmış fiş siluetiyle ayrışır. Hem orta vitrin kartlarında hem sağ şerit uygulama kartlarında yanıltıcı demo/örnek rakamlar okunmaz hale getirilir: **demo / örnek veri yazısı YOK, okunur yanıltıcı rakam YOK, köşede kalabalık durum hapı YOK.**
   - **Ön plan ve etkileşim:** Sol altta ürün adı (`18/22` 650, `#fafaf9`) ve platform alt etiketi (`13/18`, `#e7e5e4`); sağ altta dış ok `↗` (`18px`, `aria-hidden="true"`) + ekran okuyucu için `(yeni sekmede açılır)` / `(opens in a new tab)`. Kart ölçüsü `aspect-ratio: 16 / 9`, `min-height: 108px`, `border-radius: 10px`, `overflow: hidden`. Hover ve `focus-visible` tepkisi D1 tablosundaki tek geçişli `shine` + ok kayması + `2px` amber odak halkasıdır; `prefers-reduced-motion: reduce` altında tüm transform, shine ve pseudo animasyonlar tamamen kapanır.
3. **En alt: `Fotoğraflarım`** (`photos[0]` mevcutsa; mevcut 1.5 oranlı sade önizleme korunur).

#### 5. Gerçek Notion yatırım yazıları ve `/investing` sayfası

- **Üç yüzeyde aynı gerçek kaynak:** `Published = true` olan gerçek Notion yatırım yazıları eşzamanlı olarak:
  1. **Ana sayfa (`/`):** Orta sütun `Yatırım notları` bloğu (en yeni 3 kayıt),
  2. **Yazılar (`/writing`):** Tüm yazılar yıl dizini içinde `yatırım` / `investment` kategori etiketiyle,
  3. **Yatırım (`/investing`):** Tüm yatırım yazıları ters kronolojik günlük olarak görünür.
- **Kategori eşleşme dayanıklılığı:** `getPostsByCategory('investment')` (`src/lib/notion.ts:188–223`) yalnız birebir küçük harf `'investment'` beklemek yerine Notion'daki olası yayın kategori yazımlarını (`investment`, `Investment`, `investing`, `yatırım`, `Yatırım` — trim + küçük harf normalize) kapsayacak biçimde güvenli eşleme yapar; `Published = true` filtresi asla gevşetilmez.
- **`/investing` sayfasına yatırıma faydalı ekler (sıfır uydurma portföy/getiri rakamı):**
  1. **Yıl gruplu günlük + olgusal kapsam satırı:** Kayıtlar birden fazla yıla yayılıyorsa `IndexGroup` ile yıla göre gruplanır (tek yılda düz liste korunur). En az 1 yayımlanmış kayıt varsa başlık altında sade kapsam satırı gösterilir: `{N} yayımlanmış not · Son not: {tarih}` / `{N} published notes · Latest: {date}`. (0 kayıtta sayı basılmaz.)
  2. **Sağ kenar zenginleştirmesi (`İlkelerim` altında):**
     - Mevcut 4 numaralı ilke (`İlkelerim` / `My Principles`) korunur.
     - **Kullandığım portföy aracı:** Arda'nın kendi yatırım tablosunun yerine geliştirdiği **Galata Finance** (`src/lib/projects.ts:373–374`) burada tek bir kompakt blur-shine doğrudan uygulama kartıyla (`https://app.galatafinance.com`, yeni sekme) ve altında `/projects/galata-finance` inceleme bağlantısıyla yer alır.
     - **İlgili okuma köprüleri:** Sitede zaten var olan iki gerçek sayfaya sakin bağlantılar: `Kitaplık · Finans →` (`/bookshelf`) ve `Kaynaklar →` (`/resources`).
  3. Mevcut "Yatırım tavsiyesi değildir" / "Not financial advice" giriş notu ve sayfa sonu `WritingNewsletterLink` korunur.

#### 6. Tasarım sistemi, tokenlar ve bileşen eşlemesi

**Kod kaynağı:** Mevcut tokenlar `src/app/[locale]/career.module.css:1–20` ve `src/app/[locale]/interior.module.css:3–20` içindedir (`--ink`, `--note`, `--line`, `--accent`, `--green`, `--paper`). Önerilen ek tokenlar **yalnız `career.module.css`** içinde (ve ortak blur kart kullanılırsa paylaşılacak tek stil bloğunda) tanımlanır:

| Token (önerilen, kodda yok) | Tek anlamı | Açık / koyu değer | Renk dışı ipucu |
|---|---|---|---|
| `--surface-subtle` | Vitrin medya paspartusu | `#f5f5f4` / `#292524` | `1px solid var(--line)` çerçeve |
| `--scrim-start` / `--scrim-end` | Blur kart okunabilirlik perdesi | `rgba(16,18,22,0.48)` / `rgba(16,18,22,0.86)` (iki temada ortak) | Yüksek kontrast beyaz metin (`≥ 7:1`) |
| `--shine` | Kart hover/focus diyagonal yansıma | `rgba(255,255,255,0.24)` | Yalnız hareketli vurgu; anlam taşımaz |
| `--ease-tactile` | Özgün hover/focus eğrisi | `cubic-bezier(0.22, 1, 0.36, 1)` | Reduced motion'da `none` |

| Bileşen / modül | Rolü | Kaynak |
|---|---|---|
| `HomeCareer`, `Usage`, `CvDocument` | Sadeleşmiş ana sayfa, 30g AI Usage, tek kaynak TR/EN CV (ayrı proje bölümü yok) | `src/components/career-home.tsx` + `src/lib/career.ts` + `scripts/build-cv-pdf.mjs` |
| `CareerFrame` | 1280 / 728 / 390 sütun ve telefon DOM sırası | `src/components/career-frame.tsx` (güncellenir) |
| `ActivityChart` | Yalnız `public.active_agents` (`scope = 't3'`, `/api/active-agents` `no-store` 20 sn poll, `visibilitychange` yeniden doğrulama, `min(fresh_for_ms, 60000)` ms kendi kendine gizleme) canlı terminal satırı | `src/components/activity-chart.tsx` + `src/app/api/active-agents/route.ts` |
| `EngineeringQuality` | Sol şerit gerçek stüdyo geneli kalite bloğu | `src/components/career-home.tsx` içinde veya ayrı bileşen |
| `ProjectShowcase` | Orta sütun 2'li kreatif hover vitrini (`Galata Finance`, `Receipts`) | `src/components/career-home.tsx` içinde veya ayrı bileşen |
| `AppLaunchCard` | Sağ şerit ve `/investing` blur zeminli, shine + dış oklu doğrudan uygulama kartı | `src/components/app-launch-card.tsx` |
| `QuoteVerification` + `ProjectEvidenceBlock` | Receipts 125/127 alıntı deneyi + 127 çentik şeridi + yöntem (`/projects/receipts`) | `src/components/quote-verification.tsx` + `src/components/project-evidence.tsx` |
| `getPublicProjects` / `sources` | Kamu proje listesi süzgeci (yalnız `galata-finance`, `receipts`) | `src/lib/projects.ts` (güncellenir) |
| `getAgentStats` / `getActiveAgents` / `/api/active-agents` | Önbelleksiz `SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1` (`no-store`) + `min(fresh_for_ms, 60000)` ms dolum; 30g AI Usage ve kalite verileri ayrı cache'te | `src/lib/agent-metrics.ts`, `src/lib/agent-activity.ts`, `src/app/api/active-agents/route.ts` |

---

### D3 · TR/EN, responsive (390 / 728 / 1280), durumlar, worst-case ve devir

#### Responsive yerleşim ve DOM sırası

- **1280 px (`≥ 1120 px`):** `max-width: 1200px`, kenar `32px`, `grid-template-columns: 240px minmax(0, 1fr) 240px`, `column-gap: 40px`. Sol şerit: `AI Usage → Ajan orkestrasyonu → Mühendislik kalitesi`. Orta: `Projeler (2 sütun) → Yazılar → Yatırım notları → Kariyer`. Sağ şerit: `Bülten & Defter → Galata + Receipts blur kartları → Fotoğraflarım`.
- **728 px (`700–1119 px`):** Kenar `24px`, `grid-template-columns: minmax(0, 2fr) minmax(0, 1fr)` (≈ `437px` + `219px`), `column-gap: 24px`. Sol ana sütun: `Projeler (1 sütun) → Yazılar → Yatırım notları → Kariyer`. Sağ yan sütun (üstten alta): `Bülten & Defter → Galata + Receipts blur kartları → AI Usage → Ajan orkestrasyonu → Mühendislik kalitesi → Fotoğraflarım`.
- **390 px (`< 700 px`, 360 px taban uyumlu):** Kenar `20px`, tek sütun (`350px` içerik), **DOM sırası görünür sırayla birebir aynıdır** (`CareerFrame` telefon modu):
  `Profile → Projeler vitrini → Bülten & Defter → Galata & Receipts uygulama kartları → Yazılar → Yatırım notları → Kariyer → Ajan orkestrasyonu → AI Usage → Mühendislik kalitesi → Fotoğraflarım → İletişim`.
  Uygulama kartları mobilde tam genişlik, `aspect-ratio: 16 / 7`, `min-height: 92px` olur; yatay kaydırma oluşmaz.

#### TR / EN görünür metin taslakları (yerleşim örneği — RULES §10.3 uyarınca son metni Arda seçer)

| Alan | TR | EN |
|---|---|---|
| AI Usage dönem | `Son 30 gün` | `Last 30 days` |
| Aktif ajan (tazeyse, `0` dahil) | `> {N} aktif ajan` | `> {N} active agent` / `> {N} active agents` |
| Mühendislik kalitesi alt etiket | `Stüdyo geneli · Son 30 gün` | `Studio-wide · Last 30 days` |
| Mühendislik kalitesi satırları | `İnceleme` · `Birleşen PR` · `Dağıtım` | `Reviews` · `Merged PRs` · `Deploys` |
| Yatırım notları başlık / boş | `Yatırım notları` · `Henüz yayımlanmış yatırım notu yok.` | `Investing notes` · `No published investing notes yet.` |
| Uygulama kartı yeni sekme (sr-only) | `(yeni sekmede açılır)` | `(opens in a new tab)` |
| `/investing` kapsam satırı | `{N} yayımlanmış not · Son not: {tarih}` | `{N} published notes · Latest: {date}` |
| `/investing` araç başlığı | `Kullandığım araç` | `Tool I use` |

#### Ekran durumları

| Durum | Sol şerit (telemetri) | Orta sütun (vitrin ve yazılar) | Sağ şerit (bülten ve uygulamalar) |
|---|---|---|---|
| Boş | Hiç metrik yoksa her blok kendi kısa boş/erişilemez satırını gösterir; sahte `0` yok | Yazı veya yatırım notu `0` ise yalnız ilgili bölümde boş durum + arşiv bağlantısı; 2 canlı ürün sabit kalır | Bülten formu ve iki canlı uygulama bağlantısı her zaman kullanılabilir |
| Yükleniyor | Sunucu bileşeninde beklerken eski/uydurma sayı basılmaz | `/writing` ve `/investing` `Suspense` + `aria-busy` (`Busy`) korunur | Statik görsel alanları oranını (`aspect-ratio`) korur, CLS oluşmaz |
| Hata | Neon erişilemezse tek satır hata + yeniden dene bağlantısı; Receipts proxy testi yedek olmaz | Notion hatasında ilgili yazı/yatırım bölümünde hata mesajı + yeniden dene; ürünler etkilenmez | Bülten GET formu ve dış uygulama linkleri bağımsız çalışır |
| Kısmi veri | Yalnız mevcut metrik satırları basılır; eksik olanlar gizlenir, oran türetilmez | Yalnız genel yazı veya yalnız yatırım yazısı varsa diğeri boş durum gösterir | Tek ürün görseli yüklenemezse koyu zemin + scrim kontrastı (`#10151e`) metni korur |
| Bayat / süresi dolmuş veri | Aktif ajan örneği `> min(fresh_for_ms, 60000)` ms veya gelecek zaman veya `scope !== 't3'` veya offline/hata ise **sayı, terminal imleci ve blok tamamen gizlenir** (`null`). AI Usage'da tek satır tarihli tazelik notu görünür | Etkilenmez (Notion yayın tarihleri sabit gösterilir) | Etkilenmez |
| Dolu | 30g AI Usage (`Kaynaklar` satırsız) + taze aktif ajan (`0` veya `>0`) + stüdyo geneli kalite | 2 kreatif hover vitrin kartı + gerçek yazılar + gerçek yatırım notları + kısa kariyer | Tam kırpılmamış Bülten + ürün renk/şekilli Galata & Receipts kartları + fotoğraf |

#### Kontrast, klavye ve reduced motion

- **Kontrast:** Normal metin en az `4.5:1`, büyük başlık ve kontrol kenarlıkları `3:1`, blur kart scrim üstü `#fafaf9` başlık ve `#d6d3d1` alt metin en az `7:1` (açık ve koyu temada). Renk hiçbir durumda tek anlam taşıyıcısı değildir (`+` metin / ok / şekil).
- **Klavye ve odak:** İçeriğe atla → üst gezinme → profil eylemleri → vitrin kartları → yazılar/yatırım notları → kariyer → telemetri / bülten / uygulama kartları → iletişim → alt bilgi. Tüm etkileşimli hedefler en az `44 × 44 px`. Odak halkası `2px solid var(--accent)`, `outline-offset: 4px`. Blur kart ve vitrin kartı `:focus-visible` durumunda `:hover` ile aynı görsel vurguyu verir.
- **`prefers-reduced-motion: reduce`:** Shine yansıması, kart yükselmesi, fiş açısı/ölçeklenmesi, sol şerit animasyonu, terminal imleç yanıp sönmesi ve view-transition süreleri kapatılır (`transition: none`, `animation: none`); bilgi kaybı ve odak kaybı olmaz.

#### Worst-case UI tablosu (R1–R10 · kâğıt üstü yürütüm)

| # | Kötü veri / zor durum | Somut girdi | Beklenen davranış | Kâğıt denemesi |
|---|---|---|---|---|
| R1 | Veri yok (tam boş) | Neon `null`, 0 genel yazı, 0 yatırım yazısı | Sol şerit her blokta sade erişilemezlik + yeniden dene; aktif ajan/imleç yok; orta sütun 2 canlı ürünü korur, yazılar ve yatırım notları kendi boş durumunu gösterir; bülten ve uygulama kartları çalışır | karşılığı var |
| R2 | Süresi dolan / bayat / gelecek telemetri | `public.active_agents` örneği `now - sampled_at = 61 sn` (`fresh_for_ms = 120000` olsa bile `min(fresh_for_ms, 60000) = 60000` ms aşılır), `sampled_at > now` veya `scope = 'other'`; `agent_activity_24h` 5 saat eski | Aktif ajan **sayısı ve terminal imleci tamamen kaybolur** (render edilmez); 20 sn `no-store` yenilemede taze `scope = 't3'` örnek gelmezse gizli kalır; 3 saat eşiği yalnız histograma uygulanır ve histogram 7 günlük tarihli yedeğe düşer; AI Usage'da tek satır tarihli bayat uyarısı görünür | karşılığı var |
| R3 | Yanlış olumlu / sızıntı | `snapshots.running_agents = { claude: 4, codex: 1 }`, `public.active_agents = null`; `proxyTests = 98` | OS süreç sayısı asla aktif ajan olarak gösterilmez (sayı ve imleç yok); Receipts 98 proxy testi sol şeride sızmaz; `Nasıl sayıldı?` ve `ProcessNote` DOM'da yoktur | karşılığı var |
| R4 | Kaldırılan proje ve CV sızıntısı | Doğrudan `/tr/projects/shopthread`, `/en/projects/mulk`, `/tr/projects`, `/tr/cv`, `/en/cv`, `/tr/about` ve `/cv/arda-ipek-{tr,en}.pdf` ziyareti | `/projects/shopthread` ve diğer bitmemiş slug'lar gerçek `404` döner; ana sayfa ve `/projects` yalnız `Galata Finance` ve `Receipts` listeler; `/cv` ve PDF'lerde ayrı proje bölümü, telefon ve adres yoktur; iki PDF tek sayfadır ve web ile tek kaynaktan eşleşir; `/about` yan ürün içermez | karşılığı var |
| R5 | Uzun / bölünemeyen metin | 300 karakter boşluksuz TR yatırım başlığı (`İİİ...`), 240 karakter özet, `999.999.999.999` token | `overflow-wrap: anywhere`, `min-width: 0`; 390 px, 728 px ve 1280 px'te yatay taşma yok; tarih ve dil etiketi alt satıra sarılır, metinler üst üste binmez | karşılığı var |
| R6 | Dar ekran + %200 yakınlaştırma | `390 px` ve `360 px` genişlik, `%200` yakınlaştırma, TR ve EN | Tek sütun akışı korunur; vitrin ve blur uygulama kartları tam genişlikte kırpılmadan okunur; tüm düğme ve kartlar `≥ 44 px`; yatay sayfa kaydırması yok | karşılığı var |
| R7 | Kısmi veri (asimetrik) | `stats.reviews = 18`, `mergedPrs = null`, `deploys = null`; Notion'da 3 yatırım yazısı, 0 genel yazı; 1 yatırım yazısında `summary = ""` | Mühendislik kalitesinde yalnız `İnceleme: 18` görünür, oran türetilmez; ana sayfada `Yazılar` boş durumu gösterirken `Yatırım notları` 3 gerçek yazıyı listeler; boş özet düğümü basılmaz | karşılığı var |
| R8 | RTL, emoji ve HTML/XSS | Notion başlığı `<img src=x onerror=alert(1)> اختبار 📈` | Düz metin olarak kaçar, betik/etiket üretmez; `<bdi>` / `lang` ile yön izole edilir, satır hizası bozulmaz | karşılığı var |
| R9 | Blur kart görsel hatası + kontrast | `galata-finance-dashboard.webp` veya `receipts-tr.webp` yüklenemez; açık ve koyu tema | Kart zemini `#10151e` + scrim ile beyaz başlık ve alt etiket `≥ 7:1` kontrastı korur; kırık görsel çerçevesi metni örtmez; "Örnek veri / Demo" metni hiç yoktur | karşılığı var |
| R10 | Receipts detayda 127 çentik + klavye + reduced motion | `/tr/projects/receipts` 390 px ve 1280 px'te `prefers-reduced-motion: reduce`, yalnız klavye | 127 çentik (125 dolu + 2 taralı) dar ekranda 64 sütun × 2 satır sarılır; `Deney yöntemi` Enter/Space ile anında açılır; ana sayfada çentik veya deney artığı kalmaz | karşılığı var |

*(Not: R1–R10 kâğıt üstü denemesi ekranda çalıştığı anlamına gelmez; gerçek tarayıcı doğrulaması uygulama kanıtında aranır — RULES §2.2.)*

#### Yazılımcıya devir

- **Değiştirilecek / eklenecek dosyalar:**
  - `src/lib/projects.ts`: Kamu proje dizisi ve `detailSlugs` yalnız `galata-finance` ve `receipts` (bitmemiş ve odaksız kayıtlar kamu dışına alınır).
  - `src/lib/career.ts` & `scripts/build-cv-pdf.mjs`: Tek kaynak TR/EN CV (CV.C1–C3: telefon/adres yok, unvan `Backend & Applied AI Engineer`, Hiroo Studio `Nisan 2026`, `125/127` sentetik Receipts + Galata doğal dille işlem, iki tek sayfalık PDF); `proxyTests` ana sayfadan çıkarılır (yalnız `/projects/receipts`); `quoteBenchmark` `/projects/receipts` tarafından kullanılır.
  - `src/app/[locale]/about/page.tsx`: Yan ve bitmemiş ürünlerden arındırılmış TR/EN metin (yalnız Receipts, Galata Finance ve geçmiş zamanlı Prisync).
  - `src/lib/agent-metrics.ts`, `src/lib/agent-activity.ts` + `no-store` API rotası: `public.active_agents` (`sampled_at`, `active`, `fresh_for_ms`, `scope = 't3'`) `no-store` okuma, 20 sn istemci yenileme ve `min(fresh_for_ms, 60000)` ms süre dolumunda sayı + imleç kaldırma; `FRESH_FOR = 3 saat` yalnız 24 saatlik histogram (`agent_activity_24h`) için; `snapshots.running_agents` süreç sayısı asla aktif ajan kaynağı olmaz.
  - `src/lib/notion.ts` & `src/lib/writing.ts`: `getPostsByCategory('investment')` için güvenli yatırım kategori normalizasyonu (`Published = true` zorunlu).
  - `src/app/[locale]/page.tsx`, `src/components/career-home.tsx`, `src/components/career-frame.tsx`, `src/components/activity-chart.tsx`, `src/components/newsletter-clipping.tsx`, `src/app/[locale]/career.module.css`: D1 hareket dili ve D2 sütun/kart kararları.
  - `src/app/[locale]/projects/page.tsx`, `src/app/[locale]/projects/[slug]/page.tsx`, `src/components/project-evidence.tsx`: `/projects` sadeleştirmesi ve Receipts alıntı deneyinin tam taşınması.
  - `src/app/[locale]/investing/page.tsx` & `src/app/[locale]/interior.module.css`: Yıl gruplama, kapsam satırı, sağ kenarda Galata Finance blur-shine kartı ve Kitaplık/Kaynaklar bağlantıları.
  - `src/i18n/dictionaries.ts`: TR/EN yeni etiketler ve kaldırılan demo/süreç metinlerinin temizliği.
- **Kabul ölçütleri:**
  1. **CV.C1–C3:** `public/cv/arda-ipek-tr.pdf`, `public/cv/arda-ipek-en.pdf` ve `/tr/cv`, `/en/cv` (web masaüstünde yan sütunlu, mobilde tek sütun) tek kaynaktan (`src/lib/career.ts` + `scripts/build-cv-pdf.mjs`) üretilir; her iki PDF tek sütun ve tek sayfadır; telefon ve özel adres yoktur; unvan `Backend & Applied AI Engineer`, EN `Istanbul`, PrimeApps yalnız `C#/.NET`, `AngularJS` ve ERP/İK low-code (REST API iddiası yok), Hiroo Studio `Nisan 2026`, `125/127` sentetik Receipts ve Galata günlük dille işlem yer alır; CV'de ayrı proje bölümü bulunmaz.
  2. Ana sayfa ve kartsız sade metin listesi `/projects` dizininde yalnız `Galata Finance` ve `Receipts` vardır; `/projects/shopthread` ve diğer kaldırılan yollar `404` verir; `/about` ve sözlükler `Backend & Applied AI Engineer` kullanır ve yan ürünlerden arınmıştır.
  3. Sol şeritte sırayla `AI Usage` (`Son 30 gün`, `Kaynaklar` satırı yok), `Ajan orkestrasyonu` (yalnız gerçek anlık aktif sayı + terminal imleci; `SELECT sampled_at, active, fresh_for_ms, scope FROM public.active_agents WHERE id=1`, cache'siz `/api/active-agents` `no-store` 20 sn poll + görünürlük doğrulaması, `min(fresh_for_ms, 60000)` ms dolunca kendi kendine gizlenir, taze `0` geçerli; 24s/7g grafik, süreç sayısı ve açıklama yok) ve `Mühendislik kalitesi` (stüdyo geneli gerçek toplamlar, Receipts 98 testi yok) yer alır.
  4. Sağ şeritte en üstte kırpılmadan tam görünen `Bülten & Defter` (728'de sağ boşluk yok), altında yeni sekmede doğrudan uygulamayı açan ürün renk/şekilli `Galata Finance` ve `Receipts` kartları bulunur; "Örnek veri" / "Demo" metni ve okunur sahte rakam hem merkez hem sağda yoktur; hover ve `focus-visible`'da shine + dış ok tepkisi çalışır, `prefers-reduced-motion: reduce` altında tüm hareket ve pseudo animasyonlar kapanır.
  5. Receipts 125/127 alıntı deneyinin tamamı (127 çentik şeridi + yöntem açılır alanı + KPI/grafik/kapsam) `/projects/receipts` sayfasında yer alır, ana sayfada bulunmaz.
  6. Gerçek yayımlanmış Notion yatırım yazıları ana sayfa (`Yatırım notları`), `/writing` ve `/investing` sayfalarında görünür; `/investing` sağ kenarında ilkeler + Galata Finance aracı + Kitaplık/Kaynaklar köprüleri yer alır.
  7. TR ve EN'de `390 px`, `728 px`, `1280 px`, koyu/açık tema, `%200` yakınlaştırma, klavye turu, `prefers-reduced-motion: reduce` ve R1–R10 deneme verileriyle yatay taşma, kontrast düşüşü ve veri sızıntısı olmaz.
- **İstenen uygulama kanıtı:** `scripts/verify.sh` ham çıktısı; aynı sürümden TR ve EN'de `390`, `728`, `1280 px` ekran görüntüleri (açık + koyu, normal + R1/R2/R5/R10 zor veri), hover/`focus-visible` durum görüntüsü, `public.active_agents` taze (`> N aktif ajan ▋`) ve süre-dolmuş (gizli) ekran kanıtı, klavye ve reduced-motion testi, iki tek sayfalık CV PDF görseli (TR/EN) ile web `/cv` ve `/about` ekran görüntüleri.
- **Yapılmayacaklar:** CV'ye telefon, açık adres, ayrı proje listesi bölümü veya kaynaksız deneyim eklemek; `/about` içinde yan/bitmemiş ürün bırakmak; `running_agents` süreç sayısını aktif ajan diye göstermek veya 3 saatlik eşiği canlı aktif ajana uygulamak; uydurma portföy getirisi veya başarı oranı üretmek; demo/örnek veri rozeti eklemek; bitmemiş projeleri gizli sekme/accordion içinde public DOM'a sızdırmak.

#### Bağımsız inceleme ölçütleri

| İnceleyen | Kapsam | PASS ölçütü | İstenen kanıt |
|---|---|---|---|
| `reviewer` | Sözleşme (§13) ve uygulama | D1–D3 kararları, responsive/DOM sırası, `public.active_agents` (`scope = 't3'`, 20 sn `no-store`, `min(fresh_for_ms, 60000)` ms dolum, 3 saat yalnız histogram), 404 temizliği, CV.C1–C3 tek kaynak tek sayfalık PDF/web tutarlılığı ve `/about` temizliği birbiriyle ve kodla tutarlı | `dosya:satır` bulgu listesi, `scripts/verify.sh` ham çıktısı, tek sayfalık CV PDF görselleri, ekran kanıtları |
| `icerik-reviewer` | TR/EN tüm görünür metinler | Kaynaksız iddia, AI kalıbı, demo/örnek veri kalıntısı, telefon/adres ve bitmemiş ürün sızıntısı yok; boş/bayat/hata metinleri açık ve dürüst | İncelenen TR/EN metin listesi ve kaynak eşlemesi |

#### Açık sorular ve ders adayı

- **Açık soru (kalan):** `public.active_agents` (`scope = 't3'`) kaydını yazan yerel/toplayıcı tarafı canlı ortamda devreye girene kadar ana sayfada terminal satırı sözleşme gereği gizli kalır; canlıya çıkarken bu tablonun read-only Neon kullanıcısına `SELECT` izni doğrulanmalıdır.
- **Projeye özgü ders:** Blur zeminli uygulama kartları hem görsel sadeleşme sağlar hem de örnek/demo ekran görüntülerindeki yanıltıcı rakam sorununu rozet yığmadan çözer; web + tek sayfalık PDF için tek CV kaynağı sürüm kaymasını önler.
- **Hipotez adayı (PM için):** Sol şeritte kısa ömürlü (`min(fresh_for_ms, 60000)` ms) taze aktif ajan satırı ve orta sütunda ikonlu kartsız proje satırları, ana sayfayı sade tutarken canlı mühendislik etkinliğini ve ürünleri görünür kılar.

---

### §13.1 · Ana sayfa sadeleştirme güncellemesi · 16 Aralık 2026 (HIROO-59 · öncelikli)

*Arda'nın 16 Aralık 2026 yeni ana sayfa kararları, yukarıdaki §13 eski ana sayfa vitrin / ayrı orkestrasyon kartı / stüdyo geneli kalite notlarının yerine geçer. İç sayfalar (`/projects`, `/projects/[slug]`, `/cv`, `/writing`, `/investing`, `/about`, `/photos`, `/resources`, `/bookshelf`, `404`), CV PDF'leri ve sağ şerit hızlı uygulama kartları korunur.*

- **Sol şerit · Tek kompakt `AI kullanımı` / `AI usage` bloğu (A1–A2):**
  - Alt etiket: `Son 30 gün` / `Last 30 days`.
  - Ayrı `Ajan orkestrasyonu` kartı, ayrı başlık, 24s/7g histogram, kalıcı araç çubuğu ve tekrarlı metrik kaldırılır.
  - Alt alta tek kompakt 5 satır (solda koyu kalın `tabular-nums` sayı, yanında küçük normal etiket; tüm sayılar dinamik gerçek veriden gelir):
    1. `Token` / `Tokens` (`TokenBreakdown` açılır araç kırılımı klavye/dokunma uyumlu)
    2. `Çalışan ajan (saatlik)` / `Running agents (hourly)` — `/api/active-agents` (`no-store`, 60 sn poll, `visibilitychange`/`online`/`offline`) üzerinden mevcut Neon `snapshots.running_agents` (Claude, Codex, Antigravity süreçleri; `t3` hariç) ve `collected_at` saatlik kesitini okur; 3 saat (`FRESH_FOR`) tazelik eşiği geçerlidir ve taze `0` görünür. Süre dolumu, bağlantı kesilmesi, bayatlık ve geçersiz yanıtta sayı kaldırılır, etiket ve `Ölçüm yok` / `Unavailable` kalır. `> 0` iken satır sonundaki imleç vurgu renginde dört kez yanıp söner (hareket azaltıldığında sabit); `0` ve eksik veri durumunda sönük sabit imleç görünür. Tooltip saatlik kesit kapsamını ve son ölçüm zamanını dürüstçe belirtir.
    3. `İnceleme` / `Reviews`
    4. `Birleşen PR` / `Merged PRs`
    5. `Dağıtım` / `Deploys`
- **Sol şerit · `Mühendislik kalitesi` / `Engineering quality` (A3 · Yol 1 revizyonu):**
  - Başlık korunur; `Stüdyo geneli` / `Studio-wide` ibaresi, eski Receipts 125/127 alıntı deneyi paragrafı ve `/projects/receipts` bağlantısı bu bölümden kaldırılır; yukarıdaki 5 metrik tekrar edilmez; uydurma oran veya iddia yazılmaz.
  - Kutusuz (kart çerçevesi, kutu arka planı ve gölge yok), semantik `<ol>` ile 4 adımlı dikey kapı zinciri sunulur: sol kenarda adımları bağlayan `1px solid var(--line)` dikey hat ve her adımda hatta hizalı `6px × 6px` dairesel nokta (ilk 3 adımda `var(--note)`, son adımda `var(--accent)`).
  - 4 adım: **Kapsam ve mimari** / **Scope and architecture** → **Bağımsız inceleme** / **Independent review** → **Otomatik kontroller** / **Automated checks** → **Merge ve yayın** / **Merge and release**.
  - Alt bağlantı yerelleştirilmiş `/cv` sayfasına gider (`Çalışma biçimim →` / `How I work →`, `styles.textlink`).
- **Orta sütun · Vitrinsiz akış ve kartsız `Projeler` satırları (A4):**
  - Orta sütundaki iki büyük görselli vitrin kartı kaldırılır.
  - Sıra: **`Yazılar` → `Yatırım notları` → `Projeler` → `Kariyer`**.
  - `Projeler` / `Projects` altında kartsız 2 satır: küçük (`36 × 36 px`) gerçek optimize edilmiş uygulama ikonları (`public/projects/galata-finance-icon.webp` ve `public/projects/receipts-icon.webp`, sahte ikon/emoji yok) + ürün adı + kısa özet + detay sayfası bağlantısı (`/projects/galata-finance`, `/projects/receipts`) ve `Tüm projeler →` bağlantısı.
- **Sağ şerit ve diğer sayfalar (A5):**
  - Sağ şeritte kırpılmayan tam `Bülten & Defter`, altında görsel blur ve doğrudan yeni sekmede açılan `Galata Finance` ve `Receipts` uygulama kartları (`AppLaunchCard`) ve `Fotoğraflarım` korunur.
  - `728 px` tablet düzeninde sağ sütun 5 satırda (`newsletter`, `apps`, `usage`, `quality`, `photos`) boşluksuz paketlenir; `< 700 px` mobil DOM ve görsel sırası: `writing → investing → projects → newsletter → apps → career → usage → quality → photos`.
  - TR/EN `360`, `390`, `728`, `1280 px`, açık/koyu tema, klavye odak sırası ve `prefers-reduced-motion: reduce` korunur.

## 15. Menü, CV ve iletişim

Bu bölüm ve §14’teki sayaç ile kalite davranışı, §13’teki eski tariflerin yerini alır.

- Menüde ilk bağlantı `Ana sayfa` / `Home`. Türkçe ana sayfa yalnız `/tr` adresinde etkin.
- CV’de profil ve ajan incelemesi örneği, ters kronolojik deneyim ve eğitim yer alır. Dört beceri grubu 15 px metinle sağ sütunda gösterilir. Mobilde indirme kimliğin, beceriler profilin altına geçer.
- PDF’nin kaynak metni web ile ortak. 15 mm kenarlı tek A4, 11 pt gövde, şirket, rol ve tarih aynı okuma sırasındadır. Bağlantılar tıklanabilir. Üretim için Node 24 ve Chrome ile `npm run cv:pdf`.
- Randevu için [Google Takvim kurulumu](README.md#google-takvim) geçerlidir. Bağlantı eksik veya geçersizse görüşme konulu e-posta bağlantısı kullanılır.

## 16. Ajan sistemi uygulaması: ana sayfa bloğu ve detay sayfası · 25 Aralık 2026

Ad **Peron**, slug `peron`; "Beta" etiketiyle çıkar (Arda, 25.12.2026). §13.1 düzeni korunur, bu bölüm ona bir blok ve bir sayfa ekler.

### 16.1 Sorun, iki yön, seçim

Ziyaretçi AI usage sayılarını görür ve sorar: **Arda bu ajanları nereden takip ediyor, bu uygulama ne yapıyor, ne yapmıyor?** Başarı hedefi (ölçülmedi): okur bunun Arda'nın kendi kullandığı bir Mac uygulaması olduğunu, ajan başlatmadığını ve indirilemediğini söyleyebilir.

| Kaynak (25.12.2026) | Alınan yöntem | Alınmayan |
|---|---|---|
| `src/components/career-home.tsx:136–227`, `career.module.css:160–186` | Şeritte üst çizgiyle ayrılan bağımsız bloklar | Metrik satırı biçimi |
| `src/app/[locale]/interior.module.css:94–99` | Solda başlık, sağda içerik ritmi | Liste satırı |
| Uygulamanın gerçek ekranları (1280×820 ve 760×600 pt; Kurallar ayrıca 900×700) | Gerçek arayüz, oranı ve rengi değişmeden | İçlerindeki deneme verisi |

**Tasarım hafızası:** sade, kartsız dil (kullanıcı tercihi, website). Dikey zaman çizelgesi tercihi (Hiroo geneli) süreç ekranları içindir, bu sayfa süreç göstermediği için kullanılmaz.

**Yön A — Şeritte blok, ayrı sayfada üç ekran (seçilen)**

    SOL 240          ORTA            SAĞ        DETAY 1280
    AI usage                                    ← Ana sayfa
     5 canlı satır   Yazılar ...     Bülten     Peron / ne olduğu
    ───────────                                 ─────────────────────────────
    Peron • Beta                                Soru + metin 336 │ ekran 760
     tek cümle                                  Soru + metin     │ ekran
     [ekran kesiti]                             Soru + metin     │ ekran
     bağlantı →                                 Kaynak ve sınırlar
    ───────────
    Mühendislik kalitesi

Güçlü yanı: istenen yerde durur, yazıları aşağı itmez, ekranlar okunacak genişliği kendi sayfasında bulur. Bedeli: ana sayfadaki kesit küçük, içerik bir tıklama uzakta.

**Yön B — Ana sayfada gezilebilir pencere (elenen)**

    ORTA 576
    Peron   [Genel] [Eğitimler] [Kurallar]   sekmeler
    [seçilen ekran 576]
    seçilen ekranın açıklaması · detay sayfası

Güçlü yanı: üç ekran sayfadan çıkmadan görülür. Bedeli: AI usage'ın altında değildir, yazıları iter, iki ekranı sekme arkasına saklar ve 576 px'te 1280 pt'lik pencerenin yazısı yaklaşık 6 px'e iner. **Seçim A.** Yer isteğine uyar, arayüzü okunur ölçüde gösterir. Uygulama herkese açılırsa B yeniden değerlendirilir. Bu seçim tasarımcı önerisidir.

### 16.2 Ana sayfa bloğu

- **Yer:** `Usage` ile `Quality` arasında yeni `tool` yuvası. `<section aria-labelledby="tool-title">`, sınıflar `styles.section` + yeni `styles.tool`. `Usage` bölümünün içine konmaz.
- **DOM sırası:** başlık satırı `.toolHead` (`h2#tool-title.asideTitle` Peron + Beta etiketi) → bir cümle (`.note`) → tek `Link` (kesit, altında `.textlink` görünümünde bağlantı metni). Kesit `alt=""`; bağlantının erişilebilir adı görünen metindir. Tek Tab durağı, en az 44 px.
- **Beta etiketi (blok ve detay):** mevcut bileşen, değişmeden: `<StatusBadge status="building" label="Beta" />` (`status-badge.tsx:19–32`). `building` "geliştiriliyor" demektir; `earlyAccess` ve `live` erişim varmış izlenimi verdiği için kullanılmaz. Metin iki dilde "Beta", `agent-tool.ts` içinde durur, durum sözlüğüne eklenmez. Etiket `h2`/`h1`'in kardeşidir, içinde değil: başlığın adı "Peron" kalır, "Beta" hemen ardından okunur. Bağlantı, düğme veya ipucu değildir.
- **`.toolHead`:** `flex`, `wrap`, `align-items: baseline`, ara 8 px, alt boşluk 9 px, içindeki `h2` boşluğu 0. "Peron" ile "Beta" yaklaşık 100 px tutar, 240 ve 219 px'e tek satırda sığar.
- **Görsel:** `lessons-crop`: onay bekleyen bir ders, altında Onayla ve Reddet. 240 px'te yaklaşık 240×153; ders cümlesi yaklaşık 10 px, başlıklar ve cümleler tam. Çerçeve `1px solid var(--line)`, köşe 8 px, gölge ve cihaz çerçevesi yok. Cümle ile kesit arası 12 px, kesit ile bağlantı metni arası 8 px. Hover'da yalnız bağlantı metninin alt çizgisi 2 px'e kalınlaşır; odak halkası `globals.css:10–14`, yeni hareket yok.
- **Metin görevi (editor yazar):** cümle, bunun Arda'nın kendisi için yaptığı bir Mac uygulaması olduğunu söyler, en çok 90 karakter. Bağlantı metni en çok 28 karakter ve "Peron" içerir; "dene", "katıl", "indir" yok. Sayı, "canlı", "şu an" ve "yukarıdaki veriler" yok.
- **Durumlar:** `stats` null, kısmi veya bayatken blok aynen kalır. Görsel yüklenirken `width`/`height` yeri tutar, zemin `--surface-subtle`. Yüklenemezse başlık, cümle ve bağlantı yeterlidir.

**Canlı sayılarla karışmaması için dört kural**
1. Blok kendi başlığı ve üst çizgisiyle AI usage'dan ayrılır; `t.period` etiketi onu kapsamaz.
2. Kesitte Token, çalışan ajan, inceleme, PR veya dağıtım sayısı bulunmaz; yalnız onay bekleyen ders sayısı görünür. Pencerenin "çalışıyor" sayacı ve "ders, ajanda" satırı kesit dışındadır.
3. Uygulamanın bu beş canlı ölçümün kaynağı olduğu söylenmez; görüntüyle ölçüm arasında ilişki kurulmaz.
4. Hiçbir başlık, altyazı veya alt metin görüntüdeki bir sayıyı, adı ya da tarihi tekrarlamaz.

| Genişlik (`career-frame.tsx:19–69`, `career.module.css:897–941`) | Yer | Kesit |
|---|---|---|
| 1280 | Sol şerit: usage → **tool** → quality | 240×153 |
| 728 | Sağ sütun satırları: newsletter 1, apps 2, usage 3, **tool 4**, quality 5, photos 6. `grid-template-rows` beş `max-content` + `1fr`, `.center` `1 / 7` | yaklaşık 219×139 |
| 390 | `phoneOrder` ve CSS `order`: … career 6, usage 7, **tool 8**, quality 9, photos 10 | 350×223 |

### 16.3 Detay sayfası

**Rota: `/projects/peron`, kendi statik klasöründe** (`src/app/[locale]/projects/peron/page.tsx`; Next.js'te statik klasör `[slug]`'dan önce eşleşir).
- Ortak `projects/[slug]` şablonu kullanılmaz: ürün bağlantıları, tarih ve "launch" içeren rol bilgisi yayımlanmış ürün içindir (`projects/[slug]/page.tsx:60–112`). `cases/[slug]` de kullanılmaz: yalnız metin ve tablo bloğu taşır, dönüşü CV'yedir (`cases.ts:4–7`, `cases/[slug]/page.tsx:135`).
- `/projects` dizini ve ana sayfanın Projeler listesi iki üründe kalır (§13.1). `publicProjectSlugs` ve `detailSlugs` değişmez; adres `sitemap.ts`'e ayrıca eklenir.
- Dönüş: `Link.back`, `← Ana sayfa` / `← Home`, hedef `${localizePath(locale, '/')}#tool-title`.
- Üst bilgi en çok 65ch: `.titleRow` içinde `PageTitle` Peron ve yanında Beta etiketi (telefonda altında, `interior.module.css:643–647`), sonra `.purpose`. Kişisel kullanım cümlesi etiketin hemen altında olduğu için "Beta" bir davet gibi okunmaz.

| Sıra | Bölüm | Cevapladığı soru | Görsel | Metin bütçesi (dil başına) |
|---|---|---|---|---|
| 0 | Peron, Beta, `.purpose` | Bu nedir, kim kullanıyor? | yok | En çok 2 cümle, 220 karakter. macOS uygulaması ve yalnız Arda'nın kullandığı burada |
| 1 | Genel | Hangi ajan çalışıyor, sırada ne var? | `overview` | 45 kelime + altyazı |
| 2 | Eğitimler | Bir ajanın hatası nasıl kalıcı derse dönüyor, kim onaylıyor? | `lessons` | 45 kelime + altyazı |
| 3 | Kurallar | Ajanlar hangi kurallarla çalışıyor, kural nasıl yürürlüğe giriyor? | `rules` | 45 kelime + altyazı |
| 4 | Kaynak ve sınırlar | Bilgi nereden geliyor, uygulama ne yapmıyor? | yok | 1 cümle + 4 madde, madde başına 15 kelime |
| 5 | Son bağlantı | Ajanların işini nasıl denetliyor? | yok | `/cases/agent-orchestration` bağlantısı, 60 karakter |

- **4. bölümün zorunlu maddeleri** (`hiroo-mac/CLAUDE.md:11–18`): ajan veya oturum başlatmaz; commit, push ve deploy yapmaz; Finder, GitHub, Linear, T3 Code ve Claude Code'un yerine geçmez, oraya götürür; kişiseldir, indirilemez ve satılmaz. Kaynak cümlesi: Mac'teki stüdyo dosyaları ve yerel kayıtlar, Linear'dan yalnız okuma. "Ağa çıkmaz" yazılmaz.
- İndirme düğmesi, fiyat, bekleme listesi, beta kaydı, "yakında" ve kullanıcı yorumu yok. Bölüm başlıkları düz addır. Metin ekranın işini anlatır, görüntüdeki değerleri yorumlamaz.

**Yerleşim** (tokenlar `interior.module.css:3–20`; yeni kurallar sayfanın yanında `agent-tool.module.css`)

| Genişlik | Bölüm 1–3 | Bölüm 4–5 |
|---|---|---|
| 1280 (`≥1120`) | Grid `minmax(0, 336fr) minmax(0, 760fr)`, ara 40, üste hizalı: solda `h2` ve metin, sağda `figure`. 1136 px'i tam doldurur | Aynı grid: solda `h2`, sağda metin ve `.points`, en çok 65ch |
| 728 (`700–1119`) | Tek sütun: `h2` → metin → `figure` 680 px | Tek sütun, en çok 65ch |
| 390 (`<700`) | Tek sütun: `h2` → metin → telefon kesiti 350 px | Tek sütun |

Bölümler arası 64 px (telefonda 48), her bölümün üstünde `1px solid var(--line)` ve 24 px iç boşluk. Metin 16/25, `h1`–`h2` mevcut `.page` ölçüleri. Metin ile görsel arası tek sütunda 20 px, altyazı görselden 8 px aşağıda 14/20 `--note`. Görsel çerçevesi §16.2 ile aynı.

### 16.4 Çekim listesi

Üç ekran, iki tema: **6 çekim, 12 dosya**. Hepsi 2x, WebP, `public/agent-tool/` altında. `{t}` = `light` veya `dark`. Pencere eni 900 pt (760'ta kenar çubuğu kapanır); boy, alt kenar satır arasına gelsin diye ekrana göre değişir. Kırpma `x, y, en×boy`, çekimin sol üstünden pt.

| Kimlik | Ekran ve kaydırma | Pencere (pt) | Kırpma | En büyük sayfa genişliği | Dosya |
|---|---|---|---|---|---|
| `overview` | Genel, yaklaşık 80 pt kaydırılmış: araç çubuğunun hemen altında çalışan iş kutusu ve "Şu an çalışan", altta ikinci karar satırı | 900×680 | yok | 760 px | `overview-{t}.webp` |
| `overview-crop` | aynı çekim: "Şu an çalışan" başlığından üçüncü işin alt satırına, süreler dahil | — | 434, 60, 438×222 | 658 px | `overview-crop-{t}.webp` |
| `lessons` | Eğitimler, Dersler, kaydırmasız: başlıktan ilk ajanın dersine | 900×640 | yok | 760 px | `lessons-{t}.webp` |
| `lessons-crop` | aynı çekim: "Onay bekleyen" başlığından ilk dersin düğmelerine; **ana sayfa ve telefon** | — | 250, 172, 410×261 | 658 px | `lessons-crop-{t}.webp` |
| `rules` | Kurallar, en alta kaydırılmış: araç çubuğunun hemen altında "Yürürlükte … kural var" cümlesi | 900×650 | yok | 760 px | `rules-{t}.webp` |
| `rules-crop` | aynı çekim: "Kural" sütun başlığından beşinci kuralın altına, yalnız ad ve metin sütunu | — | 254, 200, 396×330 | 658 px | `rules-crop-{t}.webp` |

- **Bağlayıcı olan içerik, sayı değil:** Kaydırma ve kırpma değerleri 1280×820 ve 900×700 karelerinden hesaplandı, bu pencerelerde denenmedi. Metin değişip satır kayarsa tarif edilen sınırlar korunur, değerler ayarlanır.
- **Görünmeyecekler:** "Hiroo" (Kurallar'daki sabit `HIROO.md` satırı dahil), Genel'deki "… PASS" cümlesi ve "Haftanın ölçümleri". Araç çubuğunun alt kenarı bu satır ile sonraki içerik arasındaki boşluğa gelir; hiçbir başlık veya satır yarım kesilmez. Kurallar yeterince kaymazsa pencere boyu 600 pt'ye kadar kısaltılır, yetmezse listeye bir kural eklenir. Görüntü üstünde silme ve boyama yok. Kesitte sağ kenar bir sözcüğü ortadan kesmez. Pencere köşesinin dışı pencere zemin rengiyle doldurulur, dosya opak dikdörtgendir. Açık ve koyu dosya aynı veri, kaydırma ve kırpmayla alınır.
- **Veri kuralı:** Ad ve cümleler doğal ve kısa. Gerçek kişi, müşteri, stüdyo projesi, gizli yol ve anahtar yok. Token toplamı, başarı yüzdesi, haftalık çalışma ve verimlilik sayısı görüntüye girmez. Ajanlar ekranı bu sayıları taşıdığı için listede yok. Ekrandaki sayaçlar görünen satırlarla tutarlıdır.
- **Tema:** Açık sitede `light`, koyu sitede `dark`. İki `Image` basılır, görünürlük `:global(.dark)` ile CSS'ten verilir (`career.module.css:18`); istemci tema durumu okunmaz. Renk filtresiyle tema üretilmez.
- **Okunurluk:** 14 pt arayüz yazısı 1280'de yaklaşık 11,8, 728'de 10,6 px. 700 px altında pencere küçültülmez, `-crop` gösterilir: en geniş kesit (438 pt) 350 px'te yaklaşık 11,2 px verir. Yatay kaydırma ve büyütme penceresi yok.
- **Yükleme:** Hepsi `next/image`, varsayılan `lazy`; `priority` verilmez, böylece gizli olanlar indirilmez. `sizes`: ana sayfa `(max-width: 699px) 100vw, 240px`; geniş `(max-width: 1119px) 100vw, 760px`; telefon `100vw`.

### 16.5 İngilizce sayfada Türkçe arayüz

- Görüntüler iki dilde aynıdır, arayüz çevrilmez. EN sayfanın giriş metninde tek kısa cümle arayüzün Türkçe olduğunu söyler. Ana sayfa bloğuna bu not konmaz.
- EN bölüm başlıkları İngilizcedir. EN altyazı, görüntüdeki en önemli 2–3 etiketi karşılığıyla verir, örnek biçim: `<span lang="tr">Onay bekleyen</span>: awaiting approval`. En çok 160 karakter. TR altyazı en çok 90 karakter, çeviri taşımaz.
- Alt metin sayfa dilindedir, en çok 140 karakter: hangi ekran ve hangi tür bilgi. Değer, ad veya tarih saymaz, "ekran görüntüsü" diye başlamaz. Altyazıyı tekrarlamaz. Telefon kesitinin alt metni yalnız kesitte görüneni anlatır.

### 16.6 Erişilebilirlik ve zor durumlar

Başlık sırası `h1` → `h2`, atlama yok. Her ekran `figure` + `figcaption`. Gizli tema ve kesit `display: none` ile erişilebilirlik ağacından da çıkar, aynı anda tek `img` okunur. Klavye sırası: dönüş → son bağlantı. Görseller odak almaz. Metin en az 4,5:1. Görüntüdeki bilginin özü bölüm metninde de vardır.

| # | Girdi | Beklenen | Kâğıt denemesi |
|---|---|---|---|
| T1 | `stats=null`, `activeAgents=null` | Usage hata satırını gösterir, tool bloğu değişmez | karşılığı var |
| T2 | "Peron" + "Beta", 219 px sütun; 360 px ve %200 yakınlaştırma | 219 px'te tek satır; sığmazsa etiket alta sarılır, yatay taşma yok; başlığın adı "Peron" | karşılığı var |
| T3 | `public/agent-tool/` dosyaları 404 | Başlık, metin, alt metin ve bağlantılar kalır | karşılığı var |
| T4 | Sayfa açıkken tema değişir | Aynı kesit diğer temaya geçer, yükseklik değişmez | karşılığı var |
| T5 | 699 ↔ 700 px, 1119 ↔ 1120 px | Her genişlikte tek kesit; DOM ve görünür sıra aynı | karşılığı var |
| T6 | EN sayfa, ekran okuyucu | Türkçe etiketler `lang="tr"`, kalan metin İngilizce | karşılığı var |
| T7 | Telefonda dönüş bağlantısı, `CareerFrame` düzeni değiştirirken | Sayfa `#tool-title` bölümünde kalır | açık, tarayıcıda denenir |
| T8 | Görüntüde "3 çalışıyor", canlı satırda başka sayı | Sayaç ana sayfa kesitinde yok; detayda canlı ölçüm yok | karşılığı var |

### 16.7 Yazılımcıya devir ve ölçütler

- **Yeni:** `src/lib/agent-tool.ts` (ad, slug, yol, Beta, TR/EN metin), `src/components/tool-screen.tsx` (tema × kesit görselleri), `projects/peron/page.tsx` ve `agent-tool.module.css`, `public/agent-tool/` 12 dosya.
- **Değişen:** `career-home.tsx` (`tool` yuvası), `career-frame.tsx` (`CareerSlots`, `phoneOrder`, sol sütun), `career.module.css` (`.tool`, `.toolHead`, 728 satırları, telefon `order`), `sitemap.ts`. **Sayfa:** `Interior template="tool"`, `PageTitle`, `pageMetadata(locale, '/projects/peron', …)`. Açıklama giriş metninin ilk cümlesidir. Bilinmeyen dil `notFound()`.

| Ölçüt | PASS koşulu |
|---|---|
| U1 | Blok üç kırılımda §16.2 tablosundaki yerde; `stats=null` iken de görünür |
| U2 | `/tr/projects/peron` ve `/en/projects/peron` 200 döner, sitemap'te vardır; `/projects` iki ürün listeler, mevcut testler geçer |
| U3 | Detay §16.3 sırasında; dört sınır maddesi iki dilde var; "Beta" blokta ve detayda görünür, bağlantı değildir; indirme, kayıt, fiyat ve bekleme listesi yok |
| U4 | Her tema ve genişlikte doğru tek kesit görünür; gizli olanlar ağda istenmez; 390'da arayüzün ana yazısı en az 11 px |
| U5 | Ana sayfa kesitinde beş canlı ölçümden hiçbirinin karşılığı yok; hiçbir dosyada "Hiroo", PASS yüzdesi veya yarım satır yok; altyazı ve alt metinlerde görüntüden alınmış değer yok |
| U6 | EN sayfada Türkçe arayüz cümlesi, çevrilmiş altyazı ve `lang="tr"` var |
| U7 | 360, 390, 728, 1280 px'te yatay taşma yok; klavye turu ve T1–T8 tamam |

**İstenen kanıt:** `scripts/verify.sh` ham çıktısı; TR ve EN ana sayfa ile detayın 390, 728, 1280 px, açık ve koyu görüntüleri; `stats=null` görüntüsü; T7 denemesi. Belge ve kod `reviewer`, metin, altyazı, alt metin ve ekran görüntüleri `icerik-reviewer` tarafından incelenir.

## 17. Paylaşım görseli · 25 Aralık 2026

Sayfa başına 1200×630 PNG (`/og`), LinkedIn ve X’te küçük önizlemede de okunur kalacak kadar sade:

- Renk: kâğıt `#fafaf9`, mürekkep `#1c1917`, not `#57534e`, vurgu `#b45309` (yalnız 56×4 px üst çizgi), alt çizgi `#e7e5e4`. Başka renk yok.
- Başlık sola yaslı, 1040 px genişlikte; uzunluğa göre 96, 80 veya 68 px, en uzun kelime sığmıyorsa en az 60 px. 100 karakteri aşan metin kelime sınırında kesilir ve `…` alır.
- Alt satır: "Arda İpek" ve "ardaipek.net", üstte ince `#e7e5e4` çizgi. Ana sayfa kartında yalnız unvan (`person.title`) vardır; ad tekrarlanmaz.
- Yazı kartında başlık yazının başlığıdır; sabit sayfalarda sayfa başlığıdır (TR ve EN, metin `src/lib/social-card-title.ts` ve sözlükten gelir).
- Font: "Ardaipek Card" (Aspekta OFL türevi; kendi adıyla dağıtılır). Yalnız kart metni için kullanılır; sitenin gövde tipografisi bu değildir.
