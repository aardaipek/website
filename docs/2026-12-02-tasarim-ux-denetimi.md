# ardaipek.net tasarım, UX ve ilk izlenim denetimi

**Durum: Tamamlandı · Uzman incelemesi**  
**Tarih: 2 Aralık 2026**

Bu belge canlı sürümde görülen ilk durumu kaydeder. Bulguların ardından yapılan değişiklikler, yerel doğrulama ve Vercel dağıtımı [proje kaydında](../PROJECT_OVERVIEW.md#denetim-sonrası-uygulama) yer alır.

## Sonuç

Site ciddi ve samimi bir kişisel yayın hissi veriyor. Aspekta, küçük harfli kelime logosu ve kendi çektiğin fotoğraflar bunu taşıyor. İlk ekrandaki metin ise Arda’nın işini ağırlıklı olarak AI ürünleri ve lansmanları üzerinden anlatıyor. Alt sayfalardaki gerçek deneyim, teknik kararlar ve yatırım notları daha kişisel bir izlenim bırakıyor. En büyük kazanım, bu malzemeye daha erken geçiş vermek.

[PRODUCT.md](../PRODUCT.md) başarı sırasını bülten aboneliği, yazı okuma ve ürünlere geçiş olarak tanımlıyor. Ana sayfanın masaüstü yerleşimi ilk hedefi görünür kılıyor. Daha dar yerleşimlerde bu sıra değişiyor.

## Bulgular

| Öncelik | Bulgu ve kanıt | Öneri |
|---|---|---|
| P1 | Türkçe ana sayfada bülten formu 1280 px genişlikte 550. pikselde başlıyor. 1279 px’te 2190’a, 390 px telefonda 2819’a iniyor. Teknik yazı detayında ve yazı listesinde bültene giden bağlantı veya form görünmüyor. | Dar yerleşimde mevcut küçük bülten kartını girişin hemen altına al. Yazı sonuna yalnız bir kısa bülten bağlantısı koy. |
| P1 | Açık temada 14 px pasif menü bağlantıları yaklaşık **2,41:1**. Gövde metni 7,30:1, birincil düğme 16,74:1. Aynı menü metni koyu temada 7,83:1. | Açık temada navigasyon ve onunla aynı soluk rengi kullanan rozetleri koyulaştır. Normal metin için en az 4,5:1’i sağla. [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| P2 | 390 px’te giriş başlığı ve üç paragraf yaklaşık 512 px yüksekliğinde. İkinci paragraf dört ürünü ve lansmanları anlatıyor, aynı ürünler hemen sonraki bölümde tekrar geliyor. Canlı Yatırım günlüğünde dört not var. | İlk ekran biyografisini Arda’nın seçeceği kısa bir girişe indir. Yatırım ve çalışma biçimine ilişkin somut bir ayrıntıyı veya bir yazıya giden bağlantıyı burada kullan. Ürünlerin durumunu ilgili satırlarda tut. |
| P2 | Masaüstünde Galata Finance kartı ilk durumda bulanık panel ve yeşil noktadan oluşuyor. Adı hover veya odakta çıkıyor. Kart ve ana sayfadaki satır aynı sekmede doğrudan web uygulamasını açıyor. Projeler dizinindeki satır ise site içi detay açıyor. | Doğrudan uygulama linkini koru. Masaüstü kartının dinlenme halinde küçük bir ürün adı veya uygulamayı açtığını belirten bir ipucu göster. Fotoğraf, dashboard ve selamlama arasındaki ağırlığı yeniden dengele. |
| P2 | Yazılar sayfasında Türkçe içeriklerin etiketleri `investment`, `personal`, `engineering`. İngilizce Writing sayfasında gördüğüm altı yazının başlığı Türkçe, dil işareti yok. EN bülten kartında geri sayım mevcut. Canlı Substack abone sayfası Türkçe açıklamayı İngilizce form arayüzüyle gösteriyor. | Kategorileri arayüz dilinde göster. Türkçe yazıyı EN listesinde dil işaretiyle sun ve yazı metninin dilini işaretle. İngilizce bülten bilgisini geri sayıma ek olarak gerçek yayın durumuna bağla. [WCAG 3.1.2](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) |
| P2 | Shopthread ana sayfada erken erişim duyurusuyla görünürken proje rozeti “Yakında”. “Yolda” bölümünde Shopthread ile dört “Beklemede” proje aynı grupta. | Açık erken erişimi açıkça ayır. Ana sayfada yayımlanan/erişilebilen ürünleri öne al. Bekleyen projeleri dizinde tut. |
| P2 | 320 ve 390 px görünümünde menü düğmesi 20×20, tema 28×28, dil düğmelerinin her biri yaklaşık 31×22 CSS px. Menü açılıyor, erişilebilir ağaca `aria-expanded` durumu yansıyor. 320 px’te el emojisi tek başına ikinci satıra düşüyor. | Menü ve dil kontrollerinin dokunma alanını büyüt. Dar genişlikte başlığı ölçekle veya emojiyi metne bağla. Hedef boyutu standardında boşluk istisnası var. [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| P2 | El animasyonu varsayılan durumda sonsuz. Kodda azaltılmış hareket tercihi dikkate alınıyor. İncelenen ana sayfada “ana içeriğe geç” bağlantısı bulunmuyor, geniş ekranda DOM sırası bülten başlığını H1’den önce getiriyor. | Eli kısa bir kere hareket ettir veya sabit tut. Ana içeriğe atlama bağlantısı ekle. Görsel dizilimi CSS ile korurken DOM’da selamlamayı öne al. [Vercel Web Interface Guidelines](https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md) · [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) |
| P3 | Hakkımda sayfası deneyimi ve güncel uğraşları anlatıyor. Sayfa içeriğinde doğrudan e-posta bağlantısı yok. E-posta ana sayfanın en altında. | Hakkımda sonuna tek bir iletişim bağlantısı ekle. |

## İlk izlenim ve ziyaretçi yolları

- **X’ten yeni gelen** kişiyi fotoğraf, “Selam, ben Arda” ve gerçek ürünler karşılıyor. Tasarım sıcak, ancak neyi okumak için kalacağı ilk bakışta belirsiz. “Agentic engineer” ve ürün durumu ağırlığı ilk izlenimi araçlar ve lansmanlara çekiyor.
- **Teknik yazıyla gelen** kişinin “İki Kuyruk” yazısında ekip deneyimi ve belirli bir mimari karar görüyor olması güçlü güven kanıtı. Yazının sonu kayıt veya bir sonraki içerik için fırsat sunuyor.
- **Yatırım için gelen** kişi Akiş GYO, KAREL ve DOCO gibi somut örneklerle karşılaşıyor. Bu içerikler ana sayfadaki genel ilgi listesine göre daha ikna edici. Yatırım tavsiyesi notu sayfadaki bağlama uygun.
- **İş ve işbirliği için gelen** kişi Hakkımda'da çalışma geçmişini, Receipts veya Shopthread detayında ürün sahipliğini görüyor. Hakkımda’dan iletişime daha kısa geçiş, bu yolu tamamlar.

## Kapsam ve yöntem

T3 önizlemesinde ana sayfanın TR/EN sürümlerine, Projeler, Receipts, Shopthread, Yazılar, bir teknik yazı, Yatırım, Fotoğraflar, Hakkımda ve Substack abonelik sayfasına baktım. Ana sayfayı 320, 390, 1279, 1280 ve 1440 CSS px’te inceledim. Açık/koyu temayı, menü durumunu, temel erişilebilir adları, yazı tipini ve kontrastı kontrol ettim. 320 ve 390 px’te ana sayfada yatay taşma görmedim. Aspekta iki temada yüklendi. Abonelik sayfası açıldı, form gönderilmedi.

Skill kataloğu kapsamla eşleştirildi. Product Design Audit ve Design Critique görsel hiyerarşi ve akış için, Accessibility Review ve Web Interface Guidelines ölçülebilir arayüz bulguları için, UX Copy ve yerel ses rehberi metin için kullanıldı. Impeccable bağlamı ve rubriği ile Hallmark, design-taste-frontend ve frontend-design ilkeleri görsel karakter ve tutarlılığı değerlendirmede kullanıldı. Backend, üretim altyapısı ve diğer platformlara özel skill’ler denetim kapsamına girmedi. Bağımsız kaynak incelemesi canlı gözlemlerle karşılaştırıldı.

İlk izlenim maddeleri uzman değerlendirmesi. Ziyaretçi görüşmesi, dönüşüm ölçümü, ekran okuyucu, fiziksel telefon ve performans laboratuvar testi yapılmadı. Site kodu ve üretim ayarları değiştirilmedi.
