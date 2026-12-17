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

**Gelir (Aralık 2026'da revize edildi, bkz. Bölüm 12):**
Birinci öncelik: para kazanmak **ve vergi/resmî işlerle en az uğraşmak.** Bu yüzden:
1. **Ücretli kısım mobil uygulamada** satılır: iOS'ta Apple In-App Purchase, Android'de Google Play Billing (premium abonelik). Şirket kurmadan, GVK mükerrer 20/B istisnasıyla (özel banka hesabı, %15 stopajı banka keser, beyanname/fatura yok).
2. **Web sitesi ücretsiz kalır:** program oluşturucu, konu takibi ve SEO sayfaları Google'dan ziyaretçi çeker ve kullanıcıyı uygulamaya yönlendirir ("uygulamayı indir").
3. **Web'de ödeme alınmaz** (iyzico, PayTR vb. yok): bunlar vergi levhası yani şirket ister.
4. **AdSense beklemede:** web reklam geliri 20/B kapsamında değil; başvurmadan önce 189'a (GİB) sorulacak.
5. Koç/dershane için: koçlar uygulama içinden (mağaza ödemesiyle) "koç paketi" alabilir. Dershane/okula **faturalı lisans** ancak şirket kurulduktan sonra.

**Beklenti:** Hızlı para işi değil. Sınav dönemlerine göre trafik dalgalanır (yaz sonu ve sınav öncesi aylar yoğundur). Web sitesi trafik toplar, gelir uygulamadan gelir.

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
- Gizlilik Politikası (çerez ve localStorage kullanımı belirtilmeli; ileride reklam eklenirse güncellenir)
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
├── mobil/                    ← Expo uygulaması (Android + iOS), src/js'yi ortak kullanır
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
4. **Şimdi (web):** Google Search Console takibi, YKS-AYT, yeni içerik sayfaları. Site adına karar + iletişim e-postası. Web'e "Uygulama yakında" alanı (uygulama çıkınca mağaza linkleri).
5. **Mobil uygulama (Expo, iOS + Android):** web'deki ücretsiz özellikler + premium (Bölüm 12.2). `planlayici.js` ve `sinavlar.js` uygulamada da kullanılır; bu yüzden saf ve DOM'suz kalmalı.
6. **Resmî işler (proje sahibi yapar, müşavirsiz, Bölüm 12.4):** şimdi ALO 170'e Bağ-Kur'u sor → uygulama bitince mağaza hesapları → yayından hemen önce 20/B belgesi + özel banka hesabı.
7. **Sonra:** gelir büyüyünce şirket (web satışı, dershane lisansı). AdSense yalnızca 189'dan net cevap alındıktan sonra.

---

## 11. Claude için çalışma kuralları

- Proje sahibiyle **Türkçe** konuş; adımları basitçe açıkla. Git ve web geliştirmede yeni.
- Kod yazmadan önce kısa bir plan sun.
- Bilmediğin bilgiyi uydurma; özellikle sınav tarihlerini. Emin değilsen işaretle ve kaynağını söyle.
- Dosya veya klasör silmeden önce sor.
- Şifre ve API anahtarlarını asla dosyalara yazma; gerekirse `.env` (git'e eklenmeden) öner ve değeri proje sahibine bırak.
- Hesap açma, AdSense, hosting, Apple/Google geliştirici hesabı, vergi dairesi ve banka işlemlerini **proje sahibi kendisi yapar.**
- Vergi/SGK konusunda kesin hüküm verme; "189 (GİB) veya ALO 170'e (SGK) sor" de. Müşavir zorunlu değil.
- Web sitesine ödeme sistemi, "satın al" butonu veya fiyat ekleme; uygulamada web'e satış yönlendirmesi koyma (Bölüm 12.3).
- GitHub'a gönderme (push), yayınlama veya ücretli bir şey seçmeden önce sor.
- İçerik özgün olsun; başka sitelerden metin veya soru kopyalanmasın.
- Her özellik bitince: test et, tarayıcıda göster, kısa bir özet ver.

---

## 12. Gelir modeli ve resmî işler (en az bürokrasi)

> Kaynak: proje sahibinin "Türkiye'de bireysel geliştirici olarak uygulamadan para kazanma" rehberi (Aralık 2026). Tutarlar her yıl değişir; emin olunmayan vergi/SGK konuları 189 (GİB) ve ALO 170 (SGK) hatlarına sorulur. Bu bölüm danışmanlık değildir.

### 12.1 Neden bu model?
| Yol | Şirket gerekir mi? | Not |
|---|---|---|
| Uygulama içi satış (Apple IAP / Google Play Billing) | **Hayır** | 20/B istisnası: özel banka hesabı, %15 stopaj, 2026 sınırı 5.300.000 TL. Fatura ve KDV'yi mağaza halleder. Komisyon %15 (Apple'da Small Business Program'a başvurulmalı). |
| Web'den kartla satış (iyzico, PayTR) | **Evet** | Vergi levhası, e-arşiv fatura, ETBİS, mesafeli satış sözleşmesi, muhasebeci, Bağ-Kur. |
| Dershane/okula faturalı lisans | **Evet** | 20/B kapsamı dışında. |
| Web reklamı (AdSense) | Belirsiz | 20/B dışında; 189'a (GİB) sorulacak. |

### 12.2 Ücretsiz / premium ayrımı
- **Ücretsiz (web + uygulama):** program oluşturma, konu takibi, geri sayım, yazdırma. Site Google'dan trafik çekmeye devam etmeli; ücretsiz kısım kısılmaz.
- **Premium (sadece uygulamada, mağaza ödemesiyle):** ayrıntılı istatistik, deneme sınavı net takibi ve grafiği, hatırlatma bildirimleri, birden fazla program, ileride koç paketi (birkaç öğrenciyi takip).
- Hesap açma yine yok: satın alma mağaza hesabına bağlıdır ("satın alımları geri yükle"). Bu, Bölüm 6'daki KVKK kararını korur.

### 12.3 Mağaza kuralları (uygulama yazılırken)
- Dijital içerik/abonelik yalnızca IAP / Play Billing ile satılır. Uygulamada "web'den daha ucuza al" gibi link veya buton olmaz (App Review Guidelines 3.1.1).
- Uygulama 13 yaş ve üstüne yönelik olur, Apple **Kids** kategorisine konmaz. LGS kitlesi reşit olmadığı için Google Play'deki hedef kitle/Aileler politikası yayın öncesi kontrol edilir; gerekirse satın alma ekranı bir ebeveyn onayı adımının arkasına konur.
- Gizlilik politikası ve kullanım koşulları uygulamada ve mağaza sayfasında bulunur.
- Fiyatlar TL ve KDV dahil gösterilir; KDV'yi mağaza hesaplar.

### 12.4 Proje sahibinin yapacağı resmî işler (müşavirsiz, sırayla)
> Kaynak: "Müşavirsiz yayın rehberi" (17.12.2026). Müşavir yasal zorunluluk değil; sorular ücretsiz hatlara sorulur.

1. **Şimdi: Bağ-Kur'u sor.** ALO 170 (SGK): 20/B belgesiyle uygulama geliri alınca 4/b Bağ-Kur kaydı açılır mı, prim gerekir mi, aile sağlık sigortası etkilenir mi? Vergi soruları için 189 (GİB). Cevap tarih ve görüşen kişiyle not alınır.
2. **Uygulamayı bitir**, Apple ve Google hesaplarını aç:
   - Apple Developer Program (Individual; iPhone'daki Apple Developer uygulamasından ~649,99 TL/yıl). Onaydan sonra App Store Connect > Business: Paid Apps sözleşmesi, vergi formu (bireysel: W-8BEN).
   - Google Play Console kişisel hesap (tek seferlik ~25 USD, kimlik doğrulama). Yeni kişisel hesaplarda yayından önce kapalı test şartı var; güncel şart Console'da.
3. **Yayına göndermeden hemen önce 20/B başvurusu** (erken yapılmaz: mükellefiyet kaydıyla Bağ-Kur primi başlayabilir). dijital.gib.gov.tr > "Sosyal İçerik Üreticiliği İstisna Belgesi Talebi", faaliyet: mobil cihaz uygulama geliştiriciliği.
4. **Özel banka hesabı:** belgeyle sadece bu gelire ayrılmış TL hesap; başka para yatırılmaz. **1 ay içinde** Dijital Vergi Dairesi'nde "Sosyal İçerik Üreticiliği Banka Bilgileri Bildirimi" ile IBAN bildirilir.
5. Bu hesap App Store Connect ve Play Console'a banka hesabı olarak girilir (ödeme gelmeden önce yeterli; ilk ödeme satıştan ~1-2 ay sonra).
6. Apple **Small Business Program** başvurusu (komisyon %15).

**Yılda bir:** Ocak'ta 20/B üst sınırını kontrol et, Apple üyeliğini yenile, Bağ-Kur primi çıktıysa e-Devlet'ten borç kontrolü.

### 12.5 Şirkete geçiş sinyalleri
Web'den doğrudan satış isteği, dershane/okul lisansı talebi veya 20/B sınırına yaklaşma. 29 yaş altıysa genç girişimci istisnası (2026: 400.000 TL) değerlendirilir.

