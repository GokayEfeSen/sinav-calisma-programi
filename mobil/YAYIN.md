# Yayın rehberi (App Store + Google Play)

Bu dosya, uygulamayı mağazalara göndermek için **kod dışında** kalan her şeyi toplar.
Kod tarafı hazır; aşağıdaki adımlar hesaplar açıldıktan sonra sırayla yapılır.

> Hesap açma, ödeme ve vergi/banka işlemlerini proje sahibi yapar (CLAUDE.md Bölüm 11 ve 12.4).

## 0. Yayından önce karar verilecekler

| Konu | Şu anki değer | Not |
|---|---|---|
| Uygulama adı | `Program Defteri` (kesin, 18.12.2026) | `app.json > expo.name`. Ana ekranda uzun adlar kesilir (yaklaşık 12 harf). Mağaza adı en fazla 30 karakter. |
| Uygulama kimliği | `com.gokayefesen.programdefteri` | `app.json` (ios.bundleIdentifier, android.package) ve `src/premium/ayarlar.ts` (ANDROID_PAKET_ADI). **İlk yüklemeden sonra değiştirilemez.** Ad değişecekse önce bu değişmeli. |
| Simge | Geçici (mavi zemin, takvim + onay) | `assets/images/`. Yeniden üretmek için `python3 araclar/simge-uret.py assets/images`. |
| İletişim e-postası | `iletisim@programdefteri.com.tr` | Cloudflare Email Routing ile Gmail'e yönlenir (sadece gelen). Mağazalarda destek e-postası olarak bu yazılır. Kodda: `mobil/src/ortak.ts > ILETISIM_EPOSTA`. |
| Abonelik fiyatları | Belirlenmedi | Mağazada girilir, koda yazılmaz. |
| Sınav verileri | `src/js/sinavlar.js` içinde `DOĞRULANMALI` notları var | Soru dağılımları, konu listeleri ve net kuralı 2027 kılavuzlarından kontrol edilmeli. |

## 1. Expo hesabı ve EAS (paketleme)

Expo'nun EAS hizmeti uygulamayı bulutta derler; Mac'te Xcode ya da Android Studio gerekmez.
Ücretsiz plan yeterlidir (aylık sınırlı sayıda derleme).

```bash
cd mobil
npx eas-cli@latest login          # Expo hesabıyla giriş
npx eas-cli@latest init           # projeyi Expo hesabına bağlar (app.json'a projectId yazar)
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production
```

- İlk iOS derlemesinde EAS, Apple Developer hesabına giriş ister ve imzalama sertifikalarını kendisi oluşturur.
- İlk Android derlemesinde EAS imzalama anahtarını (keystore) kendisi oluşturur ve saklar.
- Telefonda mağazasız denemek için: `--profile onizleme` (Android'de doğrudan kurulabilen .apk verir).

Mağazaya gönderme:

```bash
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android   # ilk Android yüklemesi Play Console'dan elle yapılmalı
```

## 2. Abonelik ürünleri (kimlikler kodla AYNI olmalı)

Kimlikler `src/premium/ayarlar.ts` dosyasında: `premium_aylik`, `premium_yillik`.

**App Store Connect** (Paid Apps sözleşmesi, vergi ve banka bilgisi tamamlanmış olmalı):
1. Uygulama > Abonelikler > yeni abonelik grubu: `Premium`.
2. Grupta iki abonelik: `premium_aylik` (1 ay), `premium_yillik` (1 yıl). Fiyat TL olarak seçilir.
3. Her biri için Türkçe görünen ad ve açıklama, bir inceleme ekran görüntüsü (Premium sekmesi).
4. İlk abonelikler, uygulamanın ilk sürümüyle **birlikte** incelemeye gönderilir.

**Google Play Console** (ödeme profili tamamlanmış olmalı):
1. Para kazanma > Abonelikler > `premium_aylik` ve `premium_yillik`.
2. Her birinde tek bir temel plan (base plan): otomatik yenilenen, 1 ay / 1 yıl. Fiyat TL.
3. Temel planları "Etkin" yap.

Satın almayı denemek için: iOS'ta Sandbox test hesabı, Android'de "Lisans test kullanıcıları".
Satın alma Expo Go'da çalışmaz; EAS ile derlenmiş pakette çalışır.

## 3. Mağaza sayfası metinleri (taslak)

**Ad (en fazla 30 karakter):** Program Defteri: YKS KPSS LGS

**Alt başlık / kısa açıklama:**
- App Store alt başlık (30): `YKS, KPSS, LGS haftalık plan`
- Google Play kısa açıklama (80): `YKS, KPSS ve LGS için kişiye özel haftalık çalışma programı ve konu takibi.`

**Açıklama:**

```
Sınavına kaç gün kaldı, bu hafta hangi konuya çalışmalısın? Birkaç bilgiyi gir, sana özel haftalık çalışma programın hazır olsun.

NASIL ÇALIŞIR?
• Sınavını seç: YKS (TYT ya da TYT + AYT Sayısal, Eşit Ağırlık, Sözel, Dil), KPSS Lisans (Genel Yetenek - Genel Kültür) ya da LGS.
• Günde kaç saat, haftada kaç gün çalışabileceğini yaz.
• Her ders için "iyiyim / orta / zayıfım" seç.
• Uygulama gün gün, konu konu programını çıkarsın.

ÜCRETSİZ ÖZELLİKLER
• Kişiye özel haftalık program: zayıf olduğun derslere daha çok süre.
• Bugün ekranı: günün görevlerini işaretle, çalışma serini (🔥) koru, rozetler kazan.
• Odak sayacı (Pomodoro): 25 dakika çalış, 5 dakika mola; süre bitince bildirim gelir.
• Konu tekrarı: bitirdiğin konular 1, 7 ve 30 gün sonra tekrar için hatırlatılır.
• Ana ekran widget'ı: sınavına kaç gün kaldığını telefonun ana ekranında gör.
• Karanlık mod.
• Son haftalar tekrar ve deneme sınavına ayrılır.
• Sınava geri sayım: kalan gün, hafta ve çalışma saati.
• Konu takibi: biten konuları işaretle, ilerleme yüzdeni gör.
• Yedek alma: verilerini dosya olarak kaydet, yeni telefonda geri yükle.

PREMIUM (abonelik)
• Deneme neti takibi ve gelişim grafiği.
• Ders ders ayrıntılı istatistik ve haftalık odak süresi grafiği.
• Deneme netlerine göre öneri: neti düşük kalan derse programda otomatik daha çok süre.
• Günlük çalışma hatırlatması.
• Birden fazla program kaydetme.

GİZLİLİK
Hesap açmak gerekmez. Programın ve işaretlerin sadece telefonunda saklanır; hiçbir sunucuya gönderilmez. Reklam ve izleme yoktur.

Sınav tarihleri ÖSYM ve MEB duyurularına göre güncellenir. Bu uygulama ÖSYM ya da MEB ile bağlantılı değildir; kesin bilgi için resmî duyuruları esas alın.

Premium aboneliği aylık ya da yıllıktır ve dönem sonunda otomatik yenilenir. Dönem bitmeden en az 24 saat önce mağaza hesabınızın abonelikler bölümünden iptal edebilirsiniz.
Kullanım koşulları: https://gokayefesen.github.io/sinav-calisma-programi/kullanim-kosullari/
Gizlilik politikası: https://gokayefesen.github.io/sinav-calisma-programi/gizlilik-politikasi/
```

**Anahtar kelimeler (App Store, 100 karakter):**
`yks,tyt,ayt,kpss,lgs,çalışma programı,pomodoro,konu takibi,deneme,net,sınav,geri sayım`

**Kategori:** Eğitim. **Apple'da "Kids" kategorisi SEÇİLMEZ.**

**Adresler:**
- Gizlilik politikası: `https://gokayefesen.github.io/sinav-calisma-programi/gizlilik-politikasi/`
- Kullanım koşulları (App Store'da "EULA" alanı ya da açıklamada link): `…/kullanim-kosullari/`
- Destek adresi: `https://gokayefesen.github.io/sinav-calisma-programi/iletisim/`
- Destek e-postası: `iletisim@programdefteri.com.tr`

**Ekran görüntüleri:** iPhone 6,9" (1320×2868 ya da 1290×2796) ve Android telefon; en az 3'er tane.
Öneri: Bugün ekranı (seri + görevler), Program, Odak sayacı, Konu takibi, ana ekran widget'ı, Deneme netleri, Premium.

## 3.1 Widget ve bildirimler hakkında notlar

- **iOS widget'ı** `expo-widgets` ile yapıldı (henüz "alpha" bir Expo paketi). Uygulamayla aynı veriyi görmek için bir
  **App Group** kullanır: `group.com.gokayefesen.programdefteri`. EAS Build bunu Apple Developer hesabında genelde
  kendisi açar; açmazsa developer.apple.com > Identifiers'da hem uygulamaya hem `…programdefteri.ExpoWidgetsTarget`
  kimliğine App Groups yeteneği eklenir.
- **Android widget'ı** `react-native-android-widget` ile yapıldı; Android onu en az 30 dakikada bir kendisi günceller.
- İkisi de bu konteynerde telefonda denenemedi. İlk TestFlight / kapalı test derlemesinde mutlaka kontrol edilmeli:
  widget ekleniyor mu, sayı doğru mu, ertesi gün azalıyor mu. Sorun çıkarsa `app.json`'daki iki widget eklentisi
  kaldırılıp uygulama widget'sız yayınlanabilir (diğer özellikler etkilenmez).
- Odak sayacı, süre bitince **yerel bildirim** gönderir (sunucu yok). Bildirim izni ilk "Başla"da istenir.

## 4. Form cevapları

**App Store "App Privacy":** `Data Not Collected` (veri toplanmıyor). Uygulamada analiz, reklam ya da hesap yok.

**Google Play "Veri güvenliği":**
- Uygulama gerekli kullanıcı verilerini topluyor ya da paylaşıyor mu? **Hayır.**
- (Satın alma verileri Google Play tarafından işlenir; geliştiriciye aktarılmadığı için beyan gerekmez.)

**Yaş derecelendirmesi:** şiddet, kumar, kullanıcı içeriği, konum paylaşımı vb. hepsine "Hayır". Beklenen sonuç: Apple 4+, Google "Herkes".

**Google Play "Hedef kitle ve içerik":** yaş grubu olarak **13-15, 16-17 ve 18+** seçilir (13 yaş altı seçilmez; seçilirse Aileler politikası devreye girer). "Uygulama çocukların ilgisini çekebilir mi?" sorusuna dürüst cevap verilir; LGS kitlesi 13-14 yaşındadır.

**Apple ihracat uyumluluğu:** şifreleme yok (`ITSAppUsesNonExemptEncryption: false` app.json'da ayarlı).

**Reklam kimliği (Android):** kullanılmıyor → "Hayır".

## 5. Mağaza kuralları kontrol listesi

- [x] Abonelik yalnızca mağaza ödemesiyle; uygulamada web'e satış linki yok.
- [x] Fiyat mağazadan okunuyor; abonelik ekranında süre, otomatik yenileme ve iptal bilgisi var.
- [x] "Satın alımları geri yükle" ve "Aboneliği yönet" düğmeleri var.
- [x] Kullanım koşulları ve gizlilik politikası linkleri abonelik ekranında ve Hakkında'da.
- [x] Hesap yok; veri telefonda.
- [ ] Gerçek iPhone ve Android telefonda deneme.
- [ ] Sandbox / lisans test hesabıyla satın alma, iptal ve geri yükleme denemesi.
- [ ] Google Play: yeni kişisel hesaplarda yayından önce kapalı test şartı (güncel şart Play Console'da yazar).
- [ ] 20/B belgesi ve özel banka hesabı: ücretli sürüm yayına gönderilmeden hemen önce (CLAUDE.md 12.4).

## 6. Premium'suz yayınlamak istenirse

`src/premium/ayarlar.ts` içinde `PREMIUM_SATISI_ACIK = false` yapılır. Premium sekmesi gizlenir,
uygulama tamamen ücretsiz sürüm olarak çalışır. Abonelik ürünleri ve 20/B hazır olunca tekrar `true` yapılır.
