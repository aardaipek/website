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
| 2023–Ağustos 2026 | Prisync | Senior Software Developer |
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

- Açık girdiler: rezervasyon URL’si, onaylı PDF’ler ve ölçülmeyen maliyetler. Arda’nın teyit ettiği Prisync kaydı tüm görünümlerde **Senior Software Developer · 2023–Ağustos 2026** olarak kullanılır. Prisync geçmiş işverendir. Özel belge bağlantısı ve kişisel iletişim bilgileri aktarılmayacak. İletişim için yalnızca mevcut sitedeki açık bağlantıları kullan.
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
