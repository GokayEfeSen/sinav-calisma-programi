# Sınav Çalışma Programı — Proje Tanımı

> Bu dosya projenin amacını, kapsamını ve nasıl geliştirileceğini anlatır.
> Claude Code bu dosyayı (CLAUDE.md) proje klasöründe otomatik okur; her oturumda buna göre çalışır.
> Proje sahibi Türkçe yazar ve Türkçe cevap ister.

---

## 1. Amaç

YKS, KPSS ve LGS'ye hazırlanan öğrencilere **kişiye özel haftalık çalışma programı** hazırlayan bir web sitesi kurmak.

Öğrenci birkaç bilgi girer:
- hangi sınava girdiği,
- sınava kaç gün kaldığı,
- günde kaç saat çalışabileceği,
- hangi derslerde/konularda zayıf olduğu.

Site de bunlara göre:
- haftalık konu programı çıkarır,
- sınava geri sayım gösterir,
- "bitirdiğim konular" takibi tutar.

**Gelir:**
1. Google'dan ücretsiz ziyaretçi ("YKS çalışma programı", "KPSS çalışma takvimi" gibi aramalar) + AdSense reklamı.
2. İleride ücretli özellikler: ayrıntılı istatistik, deneme sınavı net takibi, programı PDF olarak indirme.
3. İleride: öğrenci koçlarına ve dershanelere toplu kullanım (birden fazla öğrenciyi takip etme).

**Beklenti:** Hızlı para işi değil. Sınav dönemlerine göre trafik dalgalanır (yaz sonu ve sınav öncesi aylar yoğundur). Web sitesi tutarsa mobil uygulaması yapılacak.

---

## 2. Hedef kitle

- YKS'ye (TYT/AYT) hazırlanan lise öğrencileri ve mezunlar
- KPSS'ye hazırlanan üniversite öğrencileri ve mezunlar
- LGS'ye hazırlanan 8. sınıf öğrencileri ve velileri
- Ziyaretçilerin büyük çoğunluğu **mobil**

> ⚠️ LGS kitlesi 18 yaş altıdır. Bu yüzden ilk sürümde **hesap açma ve kişisel veri toplama yok**; her şey öğrencinin kendi tarayıcısında (localStorage) saklanır. Bkz. Bölüm 6.

---

## 3. Proje sahibinin elindeki birikim

Proje sahibinin "Bilgi Defteri" adlı (1–8. sınıf, MEB müfredatı) bir uygulaması var. Oradaki:
- müfredat/ünite haritası mantığı,
- XP, rozet ve seri (streak) gibi motivasyon fikirleri

bu projede örnek alınabilir. **Kod doğrudan kopyalanmaz**; bu proje ayrı ve sade bir statik sitedir.

---

## 4. Kapsam — İlk sürüm (MVP)

### 4.1 Program oluşturucu (ana araç)
1. Sınav seçimi: YKS (TYT, TYT+AYT Sayısal/EA/Sözel/Dil), KPSS (GY-GK), LGS.
2. Sınav tarihi: varsayılan değer `js/sinavlar.js` dosyasından gelir. Kullanıcı isterse değiştirebilir.
3. Günlük çalışma süresi (saat) ve haftada kaç gün çalışılacağı.
4. Her ders için zorluk seçimi: "iyiyim / orta / zayıfım".
5. Sonuç: haftalık tablo. Hangi gün hangi dersten hangi konu, kaç dakika.
   - Zayıf derslere daha fazla zaman ayrılır.
   - Son haftalar tekrar ve deneme sınavına ayrılır.
6. Program yazdırılabilir olsun (yazdırma için ayrı CSS, `@media print`).

### 4.2 Konu takibi
- Sınavın konu listesi, ders ders, işaretlenebilir liste olarak gösterilir.
- Biten konular işaretlenir; ilerleme yüzdesi görünür.
- Veriler tarayıcıda (localStorage) saklanır. Kullanıcıya bunun **cihaza özel** olduğu ve tarayıcı verisi silinirse gideceği açıkça söylenir.
- "Yedeği indir / yükle" butonu: JSON dosyası olarak.

### 4.3 Geri sayım
- Sınava kalan gün, hafta ve "kalan çalışma saati".

### 4.4 İçerik sayfaları (SEO için)
Her biri 500–1000 kelime, özgün Türkçe:
- YKS çalışma programı nasıl hazırlanır?
- KPSS çalışma programı
- LGS çalışma programı
- TYT konuları ve önerilen sıra
- Pomodoro tekniği ile ders çalışma

Her sayfada SSS (4–6 soru) ve `FAQPage` yapılandırılmış verisi (JSON-LD).

### 4.5 Genel sayfalar
- Ana sayfa
- Gizlilik Politikası (AdSense için zorunlu; çerez ve localStorage kullanımı belirtilmeli)
- Hakkımızda, İletişim
- `sitemap.xml`, `robots.txt`

---

## 5. Teknik yapı

- **Statik site:** HTML + CSS + JavaScript. İlk sürümde sunucu ve veritabanı yok.
- Ortak başlık ve alt bilgi tekrar yazılmasın diye gerekirse sade bir statik site üreticisi (Eleventy veya Astro) kullanılabilir. Seçim sade tutulsun; proje sahibi Git, Linux ve web geliştirmede yeni.
- **Mobil öncelikli**, hızlı, temiz tasarım. Gereksiz kütüphane yok.
- **Erişilebilirlik:** etiketli form alanları, yeterli renk kontrastı, klavye ile kullanılabilirlik.
- **SEO:** her sayfada benzersiz `<title>` ve `meta description`, tek `h1`, Open Graph, Türkçe karaktersiz sade URL'ler (`/yks-calisma-programi/`).

### Klasör yapısı (taslak)

```
sinav-calisma-programi/
├── CLAUDE.md
├── README.md                 ← kurulum ve çalıştırma, basit dille
├── src/
│   ├── index.html
│   ├── program-olustur/
│   ├── konu-takibi/
│   ├── yks-calisma-programi/ ← içerik sayfaları
│   ├── gizlilik-politikasi/
│   ├── css/
│   └── js/
│       ├── sinavlar.js       ← sınav tarihleri ve ders/konu listeleri (Bölüm 7)
│       ├── planlayici.js     ← programı hesaplayan saf fonksiyonlar
│       └── depolama.js       ← localStorage okuma/yazma, yedek alma
├── tests/                    ← planlayıcı için testler
├── sitemap.xml
└── robots.txt
```

### Program hesaplama mantığı (planlayici.js)
- Saf fonksiyon olsun: girdi (sınav, tarih, süre, zorluklar) → çıktı (haftalık plan). DOM'a dokunmasın, böylece kolay test edilir.
- Konu ağırlıkları: sınavdaki soru sayısı + öğrencinin zorluk seçimi.
- Son %15'lik süre tekrar ve denemeye ayrılsın (bu oran bir sabit olarak dosyanın başında dursun).

---

## 6. Gizlilik ve KVKK

- İlk sürümde **hesap yok, sunucuya veri gönderilmiyor.** Bu bilinçli bir karardır: kitlenin bir kısmı reşit değil ve kişisel veri toplamak KVKK yükümlülüğü getirir.
- İleride hesap/bulut kaydı eklenirse (ör. Supabase), önce aydınlatma metni, açık rıza ve 18 yaş altı için veli onayı konusu proje sahibiyle konuşulmalı.
- Analitik eklenecekse çerezsiz ve kişisel veri toplamayan bir çözüm tercih edilmeli; çerez bandı Türkçe olmalı.

---

## 7. ⚠️ Sınav tarihleri ve konu listeleri

- Sınav tarihleri her yıl ÖSYM (YKS, KPSS) ve MEB (LGS) tarafından açıklanır.
- Bu değerlerin hepsi **tek dosyada** dursun: `js/sinavlar.js`.
- Her değerin yanında **hangi yıl için geçerli olduğu** ve **kaynağı** yazsın (ÖSYM sınav takvimi, MEB duyurusu).
- Emin olunmayan tarih **resmîymiş gibi gösterilmez**; `// DOĞRULANMALI` diye işaretlenir. Sitede "Tarih henüz açıklanmadı, tahmini" notu çıkar.
- Konu listeleri ÖSYM/MEB müfredatına göre hazırlanır. Başka sitelerin veya yayınevlerinin listeleri ve metinleri **kopyalanmaz.**
- Sayfalarda "Son güncelleme: AA.YYYY" notu bulunsun.

---

## 8. Test ve doğrulama

- `planlayici.js` için en az 5 senaryo testi:
  - normal durum,
  - sınava 1 hafta kalmış,
  - sınav tarihi geçmiş,
  - günde 0 saat girilmiş,
  - tüm derslerde "zayıfım" seçilmiş.
- Program toplam süresi, girilen günlük süreyi aşmamalı.
- Site yerelde çalıştırılıp tarayıcıda, özellikle mobil görünümde kontrol edilmeli.

---

## 9. Yayınlama

- Ücretsiz: GitHub Pages (proje sahibinin hesabı: GokayEfeSen), Netlify veya Cloudflare Pages.
- İleride kendi alan adı alınabilir.
- Yayınlamadan, hesap açmadan veya GitHub'a göndermeden (push) önce proje sahibine sorulmalı.

---

## 10. Yol haritası

1. **Hafta 1:** Proje yapısı, tasarım, `sinavlar.js` (önce sadece YKS-TYT), planlayıcı + testleri.
2. **Hafta 2:** Program sayfası, konu takibi, geri sayım, yazdırma görünümü.
3. **Hafta 3:** KPSS ve LGS'yi ekle, içerik sayfaları, gizlilik/iletişim, sitemap, yayınlama.
4. **Sonrası:** Google Search Console, yeni içerik sayfaları, deneme neti takibi, AdSense başvurusu. Tutarsa mobil uygulama (Expo).

---

## 11. Claude için çalışma kuralları

- Proje sahibiyle **Türkçe** konuş; adımları basitçe açıkla. Git ve web geliştirmede yeni.
- Kod yazmadan önce kısa bir plan sun.
- Bilmediğin bilgiyi uydurma; özellikle sınav tarihlerini. Emin değilsen işaretle ve kaynağını söyle.
- Dosya veya klasör silmeden önce sor.
- Şifre ve API anahtarlarını asla dosyalara yazma; gerekirse `.env` (git'e eklenmeden) öner ve değeri proje sahibine bırak.
- Hesap açma, AdSense veya hosting kaydı gibi işlemleri **proje sahibi kendisi yapar.**
- GitHub'a gönderme (push), yayınlama veya ücretli bir şey seçmeden önce sor.
- İçerik özgün olsun; başka sitelerden metin veya soru kopyalanmasın.
- Her özellik bitince: test et, tarayıcıda göster, kısa bir özet ver.
