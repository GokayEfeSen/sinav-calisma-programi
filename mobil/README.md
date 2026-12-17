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
├── src/app/          ← ekranlar (her dosya bir sekme)
│   ├── _layout.tsx   ← alttaki sekmeler
│   ├── index.tsx     ← Program: form + haftalık program + geri sayım
│   ├── konular.tsx   ← Konu takibi
│   ├── premium.tsx   ← Premium tanıtımı (satın alma henüz bağlı değil)
│   └── hakkinda.tsx  ← Gizlilik, sınav tarihleri ve kaynakları
├── src/bilesenler.tsx ← kart, buton gibi ortak parçalar
├── src/ortak.ts       ← web sitesindeki ortak kodu buraya bağlar
├── src/tema.ts        ← renkler
├── app.json           ← uygulamanın adı, simgesi vb.
└── metro.config.js    ← ../src/js klasörünü pakete dahil eder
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

## Henüz yapılmayanlar

- **Uygulama adı ve simgesi:** şimdilik geçici ("Sınav Çalışma Programı", Expo'nun varsayılan simgesi).
- **Premium satın alma:** App Store / Google Play ödemesi; Apple ve Google geliştirici hesapları açılınca bağlanacak.
  Kural: fiyat mağazadan okunur, web'e satış linki konmaz (CLAUDE.md 12.3).
- **Mağaza paketi:** Expo'nun EAS hizmetiyle yapılacak (ücretsiz Expo hesabı gerekir; o adımdan önce sorulacak).
