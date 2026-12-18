# Mobil uygulama (Android + iOS)

Web sitesinin telefon uygulaması. **Expo** (React Native) ile yazıldı: tek kod, hem Android hem iOS.

## Web sitesiyle ortak olan kısım

Uygulama, sitedeki şu dosyaları **aynen** kullanır (kopyası yoktur):

| Dosya | Ne işe yarar |
|---|---|
| `../src/js/sinavlar.js` | Sınav tarihleri, dersler, konular |
| `../src/js/planlayici.js` | Haftalık programı hesaplar |
| `../src/js/depolama.js` | Kayıt (telefonda, cihazın içinde) |
| `../src/js/ortak.js` | Tarih ve süre yazımı |

Yani bir sınav tarihini veya konuyu `src/js/sinavlar.js` içinde düzeltince hem site hem uygulama güncellenir.

## Klasörler

```
mobil/
├── src/app/                ← ekranlar
│   ├── _layout.tsx         ← en dış iskelet (premium durumu, sayfa başlıkları)
│   ├── (sekmeler)/         ← alttaki sekmeler: Program, Konular, Premium, Hakkında
│   ├── denemeler.tsx       ← premium: deneme neti takibi ve grafik
│   ├── istatistik.tsx      ← premium: ders ders istatistik
│   ├── hatirlatma.tsx      ← premium: günlük bildirim
│   └── programlar.tsx      ← premium: birden fazla program
├── src/premium/            ← abonelik: ürün kimlikleri (ayarlar.ts) ve mağaza bağlantısı
├── src/uygulamaVerisi.ts   ← sadece uygulamaya ait kayıtlar (denemeler, programlar...)
├── src/yedek.ts            ← yedek dosyası kaydetme / yükleme
├── src/hatirlatma.ts       ← bildirim zamanlama
├── src/bilesenler.tsx      ← kart, buton gibi ortak parçalar
├── src/ortak.ts            ← web sitesindeki ortak kodu buraya bağlar
├── app.json                ← uygulamanın adı, kimliği, simgesi, izinleri
├── eas.json                ← mağaza paketi ayarları
├── YAYIN.md                ← mağazaya gönderme rehberi ve mağaza metinleri
└── metro.config.js         ← ../src/js klasörünü pakete dahil eder
```

## Telefonunda denemek (ücretsiz, hesap gerekmez)

1. Telefonuna **Expo Go** uygulamasını kur (App Store / Google Play).
2. Mac'te Terminal'i aç ve şunları yaz:
   ```bash
   cd sinav-calisma-programi/mobil
   npm install        # sadece ilk sefer (birkaç dakika sürer)
   npx expo start
   ```
3. Ekranda bir **QR kod** çıkar.
   - iPhone: Kamera uygulamasıyla okut.
   - Android: Expo Go içindeki "Scan QR code" ile okut.
4. Uygulama telefonunda açılır. Kodda bir şey değişince telefon kendiliğinden yenilenir.

> Telefon ile Mac aynı Wi-Fi'da olmalı. Olmuyorsa `npx expo start --tunnel` dene.

Bilgisayarda tarayıcıda görmek için: `npx expo start --web`.

## Kontrol

```bash
npm run typecheck   # TypeScript hatası var mı?
```

## Expo Go'da premium

Satın alma Expo Go'da çalışmaz (mağaza modülü yalnızca gerçek pakette vardır). Geliştirme sırasında
Premium sekmesinin altında **"Geliştirici: premium'u aç"** düğmesi çıkar; premium ekranları bununla denenir.
Bu düğme mağazaya giden pakette yoktur.

## Yayın

Mağazaya gönderme adımları, abonelik ürünleri ve mağaza metinleri: [`YAYIN.md`](YAYIN.md).
