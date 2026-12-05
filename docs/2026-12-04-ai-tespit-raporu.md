# ardaipek.net — AI tespit raporu

**Durum: Kapandı (5 Ara 2026) — Hakkımda ve Kitaplık yeniden yazıldı, `hiroo/ai-detect-metin` dalında commit edildi (push ve deploy yok) · 6 yazı Arda'da**
**Tarih: 4 Aralık 2026** · Canlı site, Codex yeniden tasarımı sonrası metin
**Yöntem ve araç kaydı:** [research/ai-detect-2026-12-04](../../../research/ai-detect-2026-12-04/README.md) · Önceki elle denetim: [2026-12-02 metin denetimi](2026-12-02-metin-denetimi.md)

## Özet

- 6 yazı dahil 38 sayfa tarandı: 16 EN sayfa (2.827 kelime), 22 TR sayfa (11.964 kelime; 6 yazının toplamı 9.545 kelime). Fotoğraflar sayfasında metin yok.
- **EN:** desklib hiçbir sayfayı AI bandına (≥ 0,5) koymadı. En yüksek: Kitaplık 0,37 (68 kelime, kısa) ve Hakkımda 0,13 (en yüksek bölüm 0,27). Proje sayfaları ve ana sayfa 0,00–0,02.
- **TR ve yazılar:** ölçülemedi. Denenen ücretsiz dilden bağımsız yöntem (Fast-DetectGPT + Qwen2.5-1.5B) kalibrasyonda Türkçede AUROC 0,60 verdi; yazı turaya yakın. Yazıların hepsi Türkçe olduğu için sitedeki asıl yazıların AI skoru **TBD**.
- Düşük EN skoru "insan yazdı" anlamına gelmez. desklib, bağımsız testte Claude Sonnet metninin yaklaşık yarısını yakalıyor; düzenlenmiş metinde daha azını.

## EN sonuçları (desklib, 0 = insan, 1 = AI)

### EN (2827 kelime, 16 sayfa)

| Sayfa | Ölçülen kelime | desklib ort. | En yüksek bölüm | Not |
|---|---:|---:|---:|---|
| `ardaipek.net/bookshelf` | 68 | 0.37 | 0.37 | kısa, güven düşük |
| `ardaipek.net/about` | 492 | 0.13 | 0.27 |  |
| `ardaipek.net/projects/sinyal-lab` | 121 | 0.02 | 0.02 |  |
| `ardaipek.net/projects/find-best-scooter` | 148 | 0.02 | 0.02 |  |
| `ardaipek.net/projects/hiroo-studio` | 208 | 0.01 | 0.03 |  |
| `ardaipek.net/projects/shiploud` | 99 | 0.01 | 0.01 | kısa, güven düşük |
| `ardaipek.net/resources` | 104 | 0.01 | 0.01 |  |
| `ardaipek.net/projects/galata-finance` | 179 | 0.01 | 0.01 |  |
| `ardaipek.net/investing` | 120 | 0.00 | 0.00 |  |
| `ardaipek.net/projects` | 203 | 0.00 | 0.01 |  |
| `ardaipek.net/projects/shopthread` | 150 | 0.00 | 0.00 |  |
| `ardaipek.net/projects/receipts` | 148 | 0.00 | 0.00 |  |
| `ardaipek.net/` | 175 | 0.00 | 0.00 |  |
| `ardaipek.net/projects/place-timer` | 148 | 0.00 | 0.00 |  |
| `ardaipek.net/writing` | 155 | 0.00 | 0.00 |  |
| `ardaipek.net/photos` | 0 | — | — | metin yok (galeri) |

Bant: < 0,5 düşük · 0,5–0,8 orta · ≥ 0,8 yüksek. Kalibrasyonda insan örnekleri 0,00–0,23, AI örnekleri 0,93–1,00 aldı.

En yüksek iki bölüm, karar için:

- **Kitaplık (0,37):** "Books that shaped my thinking. Not a complete list — just the ones that stuck. … The best technical book I have read. Period. Small changes, remarkable results." Kısa slogan parçaları ve tire ritmi; 2 Aralık denetimindeki K3/K5 kalıpları.
- **Hakkımda (0,27):** "This website is where all of these things come together. I write about what I learn, share what I build, and keep a record of things I don't want to forget." Üçlü sıralama (K4).

## TR (ölçülmedi)

### TR (11964 kelime, 22 sayfa)

| Sayfa | Kelime |
|---|---:|
| `ardaipek.net/tr/` | 166 |
| `ardaipek.net/tr/about` | 376 |
| `ardaipek.net/tr/bookshelf` | 71 |
| `ardaipek.net/tr/investing` | 121 |
| `ardaipek.net/tr/photos` | 1 |
| `ardaipek.net/tr/projects` | 214 |
| `ardaipek.net/tr/resources` | 142 |
| `ardaipek.net/tr/writing` | 161 |
| `ardaipek.net/tr/projects/find-best-scooter` | 146 |
| `ardaipek.net/tr/projects/galata-finance` | 179 |
| `ardaipek.net/tr/projects/hiroo-studio` | 191 |
| `ardaipek.net/tr/projects/place-timer` | 141 |
| `ardaipek.net/tr/projects/receipts` | 148 |
| `ardaipek.net/tr/projects/shiploud` | 105 |
| `ardaipek.net/tr/projects/shopthread` | 145 |
| `ardaipek.net/tr/projects/sinyal-lab` | 112 |
| `ardaipek.net/tr/writing/aksgy-q226-inceleme` | 1047 |
| `ardaipek.net/tr/writing/japonya-seyahatnamesi` | 3847 |
| `ardaipek.net/tr/writing/sbux-q326-inceleme` | 3268 |
| `ardaipek.net/tr/writing/net-zarar-her-zaman-kotu-haber-degildir` | 410 |
| `ardaipek.net/tr/writing/portfoyumdeki-avusturyali` | 468 |
| `ardaipek.net/tr/writing/iki-kuyruk-bullmq-rabbitmq` | 505 |

## Düzeltme turu (5 Aralık 2026)

Kurucu kararı: EN ana dil; işaretli EN metin desklib ile ölçülerek yeniden yazıldı, değişen cümlelerin TR'si yeni EN'den türetildi. 6 TR yazıyı Arda elle kontrol ettirecek; bu turun kapsamı dışında. Kurucu 5 Aralık'ta konuyu kapattı; değişiklikler `hiroo/ai-detect-metin` dalında commit edildi, push ve deploy yok. Aynı dosyalarda olmayan, başkasına ait `src/app/[locale]/page.tsx` değişikliği commit'e alınmadı.

**Değişen dosyalar:** `src/app/[locale]/about/page.tsx` (bisiklet/Luna paragrafı, "Bu site…" paragrafı, Şu an listesinin ilk iki satırı; EN + TR), `src/app/[locale]/bookshelf/page.tsx` (üç kitap notu), `src/i18n/dictionaries.ts` (Kitaplık girişi, EN + TR). Kitap notlarındaki görüşler korundu, yalnız kalıp ifadeler çıktı ("Period.", "Dense but essential", "Small changes, remarkable results").

**Ölçüm (yerel `next build`, desklib, EN, blok sonuna nokta eklenmiş):** Kitaplık 0,56 → 0,07; Hakkımda ort. 0,10 → 0,05 (en yüksek 0,17 → 0,13).

**Yerel ölçümde yanıltıcı sonuç:** Yatırım, Kaynaklar ve Yazılar yerelde 0,25–0,62 çıktı. Sebep metin değil: yerelde Notion verisi gelmediği için sayfalar yalnız "Coming soon." kalıbını gösterdi. Bu sayfalara dokunulmadı; canlı metinleri 0,00–0,01.

## Sonraki adım (kurucu kararı)

1. **Pangram ile TR ölçümü:** bu sitenin TR metni ~12.000 kelime, API ile ~6 $. Yalnız 6 yazı ~4,8 $. Harcama onayı gerekir.
2. Ücretsiz yol: Pangram'ın web arayüzündeki ücretsiz denemelerle önce Japonya ve Starbucks yazıları (en uzun ikisi) elle kontrol edilir. Ücretsiz kota TBD.
3. ~~EN'de Kitaplık ve Hakkımda~~: 5 Aralık'ta yeniden yazıldı (yukarıda).
4. **Açık kalan tek iş:** 6 TR yazının elle kontrolü (Arda).
