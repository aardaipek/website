# ardaipek.net — metin denetimi (AI izi)

**Durum: Açık — Arda'nın kararını bekliyor**  
**Tarih: 2 Aralık 2026**  
**Ölçü:** [ses rehberi → AI izi](../../../channels/bulten/docs/voice.md) · Arda: "Bir şeyin AI tarafından yazıldığı kesinlikle anlaşılmamalı."

Sitedeki tüm TR metinler, sayfa sayfa. EN metinler TR'nin karşılığı; TR karar verilince EN ona göre yeniden yazılır. Notion'dan gelen yazılar bu listede yok.

**İşaretler:** 🔴 güçlü AI izi · 🟡 şüpheli / kalıp · 🟢 düz, dokunmaya gerek yok gibi  
**Yöntem:** Claude işaretler ve nedenini yazar. Yeni cümleyi Arda yazar ya da seçer. Claude metni kendi başına yeniden yazmaz.

Sık görülen kalıplar (kısaltma olarak kullanıldı):
- **K1** "agentic engineer" etiketi ve "AI destekli" tekrarı: aynı sayfada 3–5 kez
- **K2** "X değil, Y" / "sadece … değil" yapısı
- **K3** tire (—) ile kurulan dramatik ritim
- **K4** üçlü sıralama refleksi
- **K5** kısa slogan parçaları ("Algoritma yok, akış yok. Sadece ben.")
- **K6** toparlayan, ders veren kapanış cümlesi
- **K7** çeviri kokan Türkçe (İngilizceden kurulmuş cümle)

---

## 1. Genel (her sayfa)

1. 🔴 Meta açıklama: "Hiroo Studio’da AI destekli ürünler geliştiren agentic engineer. Yatırımcı, araştırmacı, bisikletçi." — K1, K4 · `src/i18n/dictionaries.ts:136`
2. 🟢 Menü: Yazılar, Yatırım, Projeler, Kitaplık, Kaynaklar, Hakkımda · `dictionaries.ts:139`
3. 🟢 404: "Bu sayfa mevcut değil." / "Ana sayfaya dön" · `src/app/[locale]/not-found.tsx:10`

## 2. Ana sayfa

4. 🟢 "Selam, ben Arda" · `dictionaries.ts:150`
5. 🔴 Giriş: "İstanbul’da yaşayan bir agentic engineer’ım. Gündüzleri backend sistemleri, kalan zamanda ise AI ajanlarını mühendislik ekibim olarak kullanıp kendi AI destekli ürünlerimi geliştiriyorum. Hepsi bağımsız ürün stüdyom Hiroo Studio çatısı altında." — K1, K7 ("çatısı altında", "mühendislik ekibim olarak kullanıp") · `dictionaries.ts:151`
6. 🔴 "Burası internetteki köşem — ne geliştirdiğimi, ne öğrendiğimi ve ne düşündüğümü paylaştığım bir yer. Algoritma yok, akış yok. Sadece ben." — K3, K4, K5. Sitedeki en belirgin AI cümlesi. · `dictionaries.ts:154`
7. 🟡 Stüdyo şimdi: "Stüdyo şu sıralar App Store’da yeni yayına çıkan, iPhone için AI destekli Chat Wrapped uygulaması Receipts’in lansmanını yapıyor ve …" — uzun, tanıtım bülteni tonu, K1 · `dictionaries.ts:156`
8. 🟡 İlgi alanları: "Uzun vadeli düşünme, piyasa araştırması, portföy yönetimi" / "Yazılım, finans, kişisel notlar" / "Finans, psikoloji, iş dünyası, mühendislik" — üçü de K4 · `dictionaries.ts:164–172`
9. 🟢 Bölüm başlıkları: Geliştirdiklerim, Tüm projeler, İlgi alanlarım, Son yazılar, Tüm yazılar, Bağlantılar

## 3. Projeler sayfası

10. 🟡 Açıklama: "Hiroo Studio’da tasarlayıp geliştirdiğim ve yayına aldığım AI destekli ürünler." — K1, K4 · `dictionaries.ts:181`
11. 🔴 Giriş: "… backend’den App Store’a kadar tasarlayıp geliştirdiğim ve yayına aldığım ürünler. Agentic engineer olarak çalışıyorum: ürün, mimari ve son kontrol bende; kodun büyük kısmını Claude Code gibi AI ajanları benimle birlikte yazıyor. Her biri kendi ihtiyacımdan doğuyor." — K1, K4, K6 · `dictionaries.ts:183`
12. 🟡 Rol: "Tek kişi, agentic — tasarım, AI ajanlarla kod, yayın" — K1, K3, K4 · `dictionaries.ts:205`
13. 🟢 Durum etiketleri ve link adları (Yayında, Yakında, Web sitesi, App Store…)

## 4. Proje kartları ve detay sayfaları (`src/lib/projects.ts`)

**Hiroo Studio**
14. 🔴 Kısa tanım: "Bağımsız ürün stüdyom — bir mühendis ve bir AI ajan ekibi; iPhone, Mac ve web için AI destekli uygulamalar." — K1, K3 · `:44`
15. 🔴 "Kendi geliştirdiğim bütün ürünler burada yaşıyor — … — neyi geliştireceğime, neyi bekleteceğime ve neyi kapatacağıma da burada karar veriyorum." — K3, K4 · `:52`
16. 🔴 "Stüdyo agentic engineering ile çalışıyor. … yaşayan bir özet belgesi var." — K1, K7 · `:56`
17. 🟡 Öne çıkanlar: "AI ajanlar uyguluyor, test ediyor ve belgeliyor; ben tasarlıyor, karar veriyor ve kontrol ediyorum" — çift K4 · `:62`; diğer üç madde 🟢 bilgi · `:67–74`
18. 🟢 Şimdi: Receipts odak, Shopthread erken erişim · `:79`

**Receipts**
19. 🟡 Kısa tanım: "iPhone için AI destekli Chat Wrapped: …" — K1 · `:91`
20. 🟢 Ne yaptığı (kim önce yazıyor, kim ghostluyor…) — somut, senin ürün dilin · `:102`
21. 🟡 "Uygulamayı tek bir kural etrafında kurdum: sohbet telefonda kalır." — iki nokta ile kurulan vurgu kalıbı · `:106`
22. 🟢 Öne çıkanlar ve şimdi · `:112–129`

**Shopthread**
23. 🟢 "Shopthread eşimin Etsy mağazasıyla başladı. …" — gerçek hikâye, düz · `:149`
24. 🟡 "İki yüzü olan, çok mağazalı bir Etsy bağlayıcısı: …" — K7 · `:153`
25. 🟢 Öne çıkanlar ve şimdi · `:159–176`

**Galata Finance**
26. 🟢 Kısa tanım · `:188`
27. 🟡 "… tablonun yerine geçsin diye başladı. … Türkçe öncelikli tek bir araç isteyen bireysel yatırımcılar için geliştirildi." — uzun, K7 · `:214`
28. 🟢 Öne çıkanlar ve şimdi · `:218–249`

**Place Timer**
29. 🟡 Kısa tanım: "… bir menü çubuğu uygulaması — başlat düğmesi yok." — K3, K5 · `:261`
30. 🟢 "Kafelerden, ofisten ve evden çalışıyorum; …" — gerçek ihtiyaç, düz · `:274`
31. 🟡 "Sunucu yok, analitik yok. …" — K5 · `:278`
32. 🟢 Öne çıkanlar ve şimdi · `:284–305`

**Mülk** 33. 🟡 "Sahip olduğun mülkler için sakin bir yer — …" — "sakin bir yer" K3 · `:317`

**Find Best Scooter**
34. 🟢 Kısa tanım · `:328`
35. 🟡 "… — her alan için kaynak ve kontrol tarihiyle." — K3 · `:335`
36. 🟢 Diğerleri · `:339–362`

**Sinyal Lab**
37. 🟡 "Sinyal göndermeden önce sinyallerini kanıtlamak zorunda olan …" — zekice kurulmuş kısa tanım · `:374`
38. 🟡 "Kural basit: … Kişisel bir araç — ürün değil, yatırım tavsiyesi de değil." — K2, K3, K5 · `:385`
39. 🟢 Diğerleri · `:381, :391–404`

**Shiploud**
40. 🟢 Kısa tanım ve hikâye · `:416–437`
41. 🟡 "Ancak aynı ihtiyaç kendi işimde tekrar tekrar ortaya çıkarsa geri dönecek." — K7 · `:427`

**Bu site** 42. 🟢 "Bu site — yazılar, projeler ve notlar. …" · `:449`

## 5. Yazılar, Yatırım, Kitaplık, Kaynaklar

43. 🟡 Yazılar açıklaması: "Yazılım, yatırım ve hayat üzerine düşünceler." — K4 · `dictionaries.ts:209`
44. 🟡 Yatırım açıklaması: "Piyasa notları, portföy düşünceleri ve yatırım günlüğü." — K4 · `:214`
45. 🟡 Yatırım girişi: "… Yatırım tavsiyesi değildir — sadece olan biteni anlamaya çalışıyorum." — K3 · `:216` (tavsiye notu kalmalı, cümle senin olmalı)
46. 🔴 İlkelerim: "Çeyreklerle değil, on yıllarla düşün." / "Sahip olduğun şeyi anla." / "Getiri kovalamak yerine riski yönet." / "Meraklı ve sabırlı kal." — K2, poster cümleleri; senin ilkelerin mi? · `:219`
47. 🟡 Kitaplık: "Düşünce biçimimi şekillendiren kitaplar. Eksiksiz bir liste değil — sadece akılda kalanlar." — K2, K3 · `:229–231`
48. 🟡 Kitap notları: "Değer yatırımının kutsal kitabı. Yoğun ama vazgeçilmez." / "Okuduğum en iyi teknik kitap. Nokta." / "Küçük değişiklikler, dikkat çekici sonuçlar. Tekrar tekrar dönüyorum." — K5 · `src/app/[locale]/bookshelf/page.tsx:23–64`
49. 🟡 Kaynaklar: "Takip ettiğim bültenler, podcast’ler ve araçlar." / "Düzenli olarak okuduğum, dinlediğim ve kullandığım şeyler. …" — K4 · `dictionaries.ts:240–242`

## 6. Hakkımda (`src/app/[locale]/about/page.tsx`, TR blok satır 42'den itibaren)

50. 🔴 "Ben Arda. İstanbul’da doğup büyüdüm. … Fabrika yok, stok yok — sadece bir bilgisayar ve bir fikir." — K3, K5 · `:46–48`
51. 🟡 "… kendimi yığının iki tarafına da ilgi duyarken buldum — hem doğru hissettiren arayüzler hem de ölçeklenen sistemler kurmak." — K3, K7 ("yığının iki tarafı" = both sides of the stack) · `:51–54`
52. 🔴 "Farklı büyüklükte şirketlerde çalıştım. Herkesin her işi yaptığı küçük ekipler. Koordinasyonun asıl ürün olduğu büyük ekipler. İkisi de bana bir şey öğretti." — K5, K6, K7 · `:57–59`
53. 🟡 PrimeApps / Martı / Prisync cümleleri — K4 (üç şirket, üç ders) · `:59–64`
54. 🔴 "… bir agentic engineer olarak çalışıyorum: ürün kararları, mimari ve son kontrol bende; … Tek bir kişinin … App Store’a kadar götürebilmesi bu sayede mümkün oluyor." — K1, K4, K6 · `:67–74`
55. 🟡 "Ürünlerin çoğu da AI üzerine kurulu: …" — K1 · `:77–83`
56. 🔴 "Ama sadece bir geliştirici değilim. … hiç çıkmak istemediğim bir tavşan deliğine dönüştü. Parayı anlamanın kodu anlamak kadar önemli olduğuna inanıyorum — ikisi de sistem ve ikisi de uzun vadeli düşünmeyi ödüllendiriyor." — K2, K3, K6, K7 ("tavşan deliği") · `:86–91`
57. 🟡 "Ekran başında değilsem beni … bisiklette, bir F1 yarışı izlerken ya da evin asıl patronu kedim Luna ile koltukta bulabilirsin." — K4, şablon kapanış · `:94–96`
58. 🔴 "Bu site bütün bunların bir araya geldiği yer. Öğrendiklerimi yazıyor, geliştirdiklerimi paylaşıyor ve unutmak istemediğim şeylerin kaydını tutuyorum." — K4, K6 · `:99–101`
59. 🟡 Şimdi: "Hiroo Studio’yu agentic engineer olarak yürütüyorum — AI ajanlarıyla AI destekli ürünler geliştiriyorum." — K1, K3 · `:190–191`
60. 🟢 Şimdi'nin diğer maddeleri (Prisync, Receipts, Shopthread, Galata, "Daha düzenli yazmaya çalışıyorum.") · `:186–205`
61. 🟡 Hakkımda açıklaması: "Kişinin arkasındaki hikâye." — K7 ("the story behind the person") · `dictionaries.ts:247`

---

## Özet

- 🔴 13 madde · 🟡 28 madde · 🟢 20 madde
- En çok iz: **Hakkımda** ve **ana sayfa girişi**. Ziyaretçinin ilk okuduğu iki yer.
- En sık kalıp: **K1** ("agentic engineer" / "AI destekli"). Sitede 15'ten fazla geçiyor. Önce bunun kararı: etiket kalacak mı, kaç yerde?
- 🟢 olanların ortak yanı: somut ve senin yaşadığın şeyler (eşinin Etsy mağazası, kafeden çalışmak, ghostlama skorları). Yeni metinler için örnek bunlar.

## Sıradaki adım (öneri)

1. Arda bu listede her 🔴 / 🟡 için karar verir: **kalsın / sil / kendim yazarım**.
2. "Kendim yazarım" olanları Arda yazar (sesli not ya da dağınık cümle yeterli); Claude yalnız yazım ve yerleşimi yapar, yeni cümle eklemez.
3. TR bitince EN karşılıkları aynı yöntemle.

---

## Öneriler — ikinci tur (2 Ara 2026)

**Önce tek karar (K1):** Sitede AI ile çalıştığını **anlatmak** (içerik) ile metnin AI tarafından **yazılmış gibi durması** (üslup) ayrı şeyler. Öneri: AI ile çalıştığın gerçeği Hakkımda ve Hiroo Studio sayfasında **birer kez**, düz bir cümleyle kalsın. "Agentic engineer" etiketi ve "AI destekli" sıfatı diğer her yerden çıksın. Aşağıdaki öneriler bu kararı varsayar; farklı karar verirsen ona göre değişir.

**Yöntem:** Öneriler mümkün olduğunca **silme ve kısaltma**. Sitedeki gerçek bilgi kalıyor, süs gidiyor, yeni iddia eklenmiyor. Her madde için yazman yeterli: **olsun** (öneriyi al) · **kalsın** (şimdiki metin) · **sil** · **kendim yazarım**. "Kendim yazarım" dediklerinde yanındaki soruya sesli not ya da dağınık cümleyle cevap vermen yeter.

| # | Öneri | Kendin yazacaksan soru |
|---|---|---|
| 1 | "Yazılımcı. Hiroo Studio’da kendi ürünlerimi geliştiriyorum." | Seni hiç tanımayan biri Google'da adının altında ne okumalı? |
| 5 | "İstanbul’da yaşıyorum. Gündüz Prisync’te backend yazıyorum, kalan zamanda Hiroo Studio’da kendi ürünlerimi geliştiriyorum." | — |
| 6 | Tamamen sil. | Bu siteyi bir arkadaşına nasıl anlatırdın? |
| 7 | "Şu sıralar Receipts’le uğraşıyorum. Shopthread erken erişimde. Galata Finance ve Place Timer yayında." | — |
| 8 | Alt açıklamaları kaldır, yalnız başlıklar kalsın: Yatırım · Yazı · Okuma. | Her biri için gerçekten ilgilendiğin tek bir şey (ör. "BIST'te temettü") |
| 10 | "Hiroo Studio’da geliştirdiğim ürünler." | — |
| 11 | "Hiroo Studio’da geliştirdiğim ürünler. Hepsi kendi ihtiyacımdan çıktı." | — |
| 12 | "Tek kişi" | — |
| 14 | "Bağımsız ürün stüdyom. iPhone, Mac ve web uygulamaları." | — |
| 15 | "Kendi ürünlerimin hepsi burada. Hangisine devam edeceğime, hangisini bekleteceğime de burada karar veriyorum." | — |
| 16 | "Kodun, testlerin ve belgelerin çoğunu Claude Code ve Codex yazıyor. Ürün kararları, mimari ve son kontrol bende." (K1'in tek yeri) | AI ile çalışmayı sen nasıl anlatırsın? |
| 17 | Sil (16 aynı şeyi söylüyor). | — |
| 19 | "iPhone için Chat Wrapped: bir WhatsApp sohbetini paylaşılabilir bir fişe çeviriyor." | — |
| 21 | "Sohbet telefondan çıkmıyor." + mevcut ikinci ve üçüncü cümle | — |
| 24 | "Çok mağazalı bir Etsy bağlayıcısı: bir web paneli ve bir MCP sunucusu. Satıcı Claude’dan ilan taslağı hazırlatabiliyor, stok güncelleyebiliyor, siparişlere bakabiliyor. Her değişiklik geriye dönük izlenebiliyor." | — |
| 27 | "Kendi portföyümü tuttuğum tablonun yerine geçsin diye başladı. BIST, ABD hisseleri, fon ve altın tutup hepsini tek yerde görmek isteyen yatırımcılar için." | — |
| 29 | "Nerede ve ne kadar çalıştığını kendiliğinden tutan bir menü çubuğu uygulaması." | — |
| 31 | "Sunucusu ve analitiği yok. Kayıtlı yerler ve geçmiş Mac’te kalıyor." | — |
| 33 | "Mülklerin kirası, kredisi, bakımı ve belgeleri tek yerde. TestFlight’ta." | — |
| 35 | Son parçayı ayır: "… yan yana karşılaştırmanı sağlıyor. Her alanın kaynağı ve kontrol tarihi yazıyor." | — |
| 37 | "Kendi işlemlerim için yazdığım teknik analiz aracı." | — |
| 38 | "Maliyetler düşüldükten sonra backtest gerçek bir avantaj göstermezse canlı sinyal yok. Kişisel bir araç, yatırım tavsiyesi değil." | — |
| 41 | "Aynı ihtiyaç tekrar çıkarsa geri dönerim." | — |
| 43 | "Yazdıklarım." | — |
| 44 | "Piyasa notlarım ve yatırım günlüğüm." | — |
| 45 | "Kendi piyasa notlarım. Yatırım tavsiyesi değildir." | — |
| 46 | Bu dört ilke senin değilse sil; bölüm başlığıyla birlikte kalkar. | Gerçekten uyguladığın kurallar neler? (ör. pozisyon büyüklüğü, ne zaman satarsın) |
| 47 | "Okuduğum ve aklımda kalan kitaplar." | — |
| 48 | Notları kaldır, yalnız kitap ve yazar kalsın. | Her kitap için ağzından çıkan tek cümle |
| 49 | Açıklama kalsın (düz bir liste); giriş paragrafı silinsin. | — |
| 50 | "Ben Arda. İstanbul’da doğup büyüdüm. Yazılıma, insanların gerçekten kullandığı şeyler yapmak istediğim için girdim." (son cümle silinir) | — |
| 51 | "Figma tasarımlarını HTML ve CSS’e çevirerek başladım. Sonra Angular’a geçtim, birkaç web uygulaması yaptım, zamanla backend’e de kaydım." | — |
| 52 | Tamamen sil; paragraf şirket cümleleriyle başlasın. | — |
| 53 | "PrimeApps’te ve Martı’da çalıştım. Şimdi Prisync’te Senior Full-Stack Developer’ım; backend ({stack}) ve frontend (React, Vite, Redux) tarafında." | Martı'da somut olarak ne yaptın? Bir cümle yeter. |
| 54 | "Mesai dışında kendi stüdyom Hiroo Studio’yu yürütüyorum. Kodun çoğunu Claude Code ve Codex ile yazıyorum; ürün kararları ve son kontrol bende." (K1'in ikinci yeri) | — |
| 55 | "Ürünlerin çoğunda AI var: Receipts WhatsApp sohbetini analiz edip fişe çeviriyor, Shopthread Etsy mağazalarını Claude’a bağlıyor. Hepsi projeler sayfasında." | — |
| 56 | "Piyasaları araştırmaya ve kendi portföyümü yönetmeye ciddi zaman ayırıyorum. *Zengin Baba Yoksul Baba* ile başladı." (gerisi silinir) | Para ile kod arasındaki bağı kendi cümlenle söylemek ister misin? |
| 57 | "Ekran başında değilsem bisiklette, F1 izlerken ya da kedim Luna’yla koltuktayım." | — |
| 58 | Tamamen sil. | — |
| 59 | "Hiroo Studio’da kendi ürünlerimi geliştiriyorum." | — |
| 61 | "Hakkımda." | — |

Not: Öneriler de benden çıktı; bu yüzden her biri yasak kalıp listesine karşı kontrol edildi, ama son söz senin. EN metinler, TR kararları netleşince aynı yöntemle güncellenir.
