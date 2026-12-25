# ardaipek.net — kişisel site

Next.js + Tailwind + Notion API, Vercel'de yayında. Komutlar: `npm run dev`, `npm run build`, `npm start`. Studio girişi ve güncel durum: [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md).

## Google Takvim

1. [Plan tablosundan](https://support.google.com/calendar/answer/16287038?hl=en) ikincil takvimde randevu programı oluşturma ve birden fazla takvimde müsaitlik kontrolü desteğini doğrula. Kişisel Gmail hesabı tek başına ikincil takvimi desteklemez. Work seçilemiyorsa veya Personal çakışmaları kontrol edilemiyorsa `MEETING_URL` boş kalır. Bu durumda site görüşme için e-posta taslağı açar.
2. Desteklenen hesapta masaüstü Google Takvim → Oluştur → [Randevu programı](https://support.google.com/calendar/answer/10729749?hl=en). Başlık, süre, Europe/Istanbul, uygun saatler, bildirim süresi ve görüşmeler arası boşluğu belirle. Takvim olarak **Work** seç. Müsaitlik denetimine **Work** ve **Personal** ekle. [Meşgul zamanların engellendiğini kontrol et](https://support.google.com/calendar/answer/16287054?hl=en).
3. İleri adımında görüşme yöntemini, formu ve herkese açık bilgileri kontrol et. Kaydettikten sonra Rezervasyon sayfaları menüsünden [bağlantıyı kopyala](https://support.google.com/calendar/answer/10733297?hl=en). Gizli pencerede açıp saat dilimini ve her iki takvimde dolu zamanların gizlendiğini doğrula.
4. Yalnızca herkese açık `https://calendar.app.google/…` veya `https://calendar.google.com/calendar/appointments/schedules/…` bağlantısını `MEETING_URL` olarak derleme ve çalışma ortamına ekle. CV statik üretildiği için her değişiklikte yeniden derle. Ana sayfa ve CV’de iki dilde bağlantının doğru sayfayı yeni sekmede açtığını kontrol et. Takvim kimliği, OAuth veya API anahtarı gerekmez.

## Paylaşım görseli ve sosyal etiketler

- `/og` (ana sayfa), `/og/<yol>` (sabit sayfalar, ör. `/og/cv`) ve `/tr/og/...` (Türkçe) 1200×630 PNG üretir; etiketler her sayfanın `og:image` ve `twitter:image` alanına yazılır. Sabit sayfa görselleri derleme anında üretilir.
- `/og/writing/<slug>` yazı görselini istek anında üretir; slug yazı listesinde yoksa 404, liste okunamazsa 503 döner (ikisi de önbelleğe alınmaz). Yazı listesi 60 saniye önbelleklidir.
- Görsel fontu `src/app/fonts/og/ArdaipekCard-450.ttf` ve `ArdaipekCard-650.ttf` dosyalarıdır (Aspekta OFL türevi; kendi adıyla, OFL’nin ayrılmış adı kullanılmadan). Sunucusuz pakete girmesi için `next.config.ts` içinde izlenir.
- `npm run test:social-cards`: görsel, etiket ve yazı görseli testleri (Node 24).
- `npm run check:social-cards`: çalışan bir sunucuya karşı her sayfanın etiketlerini ve görselini kontrol eder. Önce `npm run start`, sonra `node scripts/check-social-cards.mjs http://localhost:3000` (ek yollar sonradan verilebilir).

## Yerel ajan ölçümü

Node 24 ile `projects/website` dizininde, yalnızca yerel veriyi okumak için `HIROO_METRICS_PREVIEW=1 node scripts/metrics-preview.mjs` çalıştır. Yazdırılan yerel URL’yi ikinci terminalde `HIROO_METRICS_READ_URL` olarak ayarlayıp `npm run dev` çalıştır. Bu adaptörün erişebildiği yerel metrik SQLite dosyası gerekir. Üretimde okuma hesabı Neon `snapshots` tablosundan son `running_agents` (Claude, Codex, Antigravity süreçleri) ve `collected_at` kesitini okur (3 saat tazelik eşiği). Erişim veya taze ölçüm yoksa sayı yerine eksik veri durumu (`Ölçüm yok` / `Unavailable`) görünür.

> Aşağıdaki metin projenin ilk Create React App şablonundan kalmıştır ve güncel değildir.

---

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
