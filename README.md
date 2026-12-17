# Sınav Çalışma Programı

YKS, KPSS ve LGS'ye hazırlanan öğrencilere kişiye özel haftalık çalışma programı hazırlayan statik web sitesi.
Projenin amacı, kapsamı ve kuralları `CLAUDE.md` dosyasında.

## Şu an neler var? (3. hafta sonu)

| Dosya / klasör | Ne işe yarar |
|---|---|
| `src/index.html` | Ana sayfa, geri sayım, rehber listesi |
| `src/program-olustur/` | Program oluşturma formu ve haftalık program (yazdırılabilir) |
| `src/konu-takibi/` | Konuları işaretleme, ilerleme yüzdesi, yedek indirme/yükleme |
| `src/yks-calisma-programi/`, `kpss-…`, `lgs-…`, `tyt-konulari/`, `pomodoro-teknigi/` | SEO rehber yazıları (SSS + FAQPage verisi) |
| `src/hakkimizda/`, `src/iletisim/`, `src/gizlilik-politikasi/` | Genel sayfalar |
| `src/sitemap.xml`, `src/robots.txt` | Arama motorları için (adres: gokayefesen.github.io/sinav-calisma-programi) |
| `.github/workflows/yayinla.yml` | GitHub'a her gönderimde testleri çalıştırıp siteyi yayınlar |
| `src/js/sinavlar.js` | Sınav tarihleri, dersler, soru sayıları, konu listeleri (TYT, KPSS Lisans GY-GK, LGS) |
| `src/js/planlayici.js` | Programı hesaplayan kod. Sayfaya dokunmaz, sadece hesap yapar. |
| `src/js/depolama.js` | Tarayıcıya kaydetme (localStorage) ve yedek dosyası |
| `src/js/ortak.js` | Tarih, süre ve geri sayım için küçük yardımcılar |
| `src/css/` | Tasarım (`stil.css`) ve yazdırma görünümü (`yazdir.css`) |
| `tests/` | Planlayıcı ve depolama testleri |
| `mobil/` | Android + iOS uygulaması (Expo). `src/js` dosyalarını ortak kullanır. Telefonda deneme: `mobil/README.md` |

Sitenin kök klasörü `src/`'dir: yayınlarken bu klasörün içeriği yüklenir.

## Yayından önce yapılacaklar

- `src/iletisim/index.html` içindeki "(yakında eklenecek)" yerine iletişim e-posta adresini yaz.
- `src/js/sinavlar.js` içindeki `DOĞRULANMALI` notlarına bak (soru dağılımları, konu listeleri).
- Ortak üst menü ve alt bilgi her sayfada ayrı ayrı yazılı. Bir link eklerken tüm sayfalarda güncellemek gerekir.

## Siteyi bilgisayarında açma

Sayfalar JavaScript modülleri kullandığı için dosyaya çift tıklayınca çalışmaz; küçük bir yerel sunucu gerekir.
Terminal'de:

```
cd ~/benim-ofis/sinav-calisma-programi/src
python3 -m http.server 8000
```

Sonra tarayıcıda http://localhost:8000 adresini aç. Kapatmak için Terminal'de `Ctrl + C`.

Telefonda görmek için: bilgisayar ve telefon aynı Wi-Fi'da olmalı. Bilgisayarın yerel IP adresini
(Sistem Ayarları > Wi-Fi > Ayrıntılar) bulup telefonda `http://IP-ADRESİ:8000` adresini aç.

## Testleri çalıştırma

Bilgisayarında Node.js kurulu olmalı. Kurulu mu diye bakmak için Terminal'de:

```
node --version
```

`v20` veya daha yeni bir sürüm görüyorsan hazırsın. Görmüyorsan https://nodejs.org adresinden "LTS" sürümünü indirip kur.

Sonra Terminal'de proje klasörüne gir ve testleri çalıştır:

```
cd ~/benim-ofis/sinav-calisma-programi
npm test
```

Sonunda `# fail 0` yazıyorsa bütün testler geçmiş demektir.

## Programın nasıl hesaplandığı (kısaca)

1. Bugünden sınavdan önceki güne kadar olan günler sayılır. Haftada seçilen gün kadar çalışılır, kalan günler dinlenme günüdür.
2. Çalışma günlerinin son %15'i tekrar ve deneme sınavına ayrılır (bir gün deneme + analiz, bir gün genel tekrar).
3. Kalan süre derslere dağıtılır: ders ağırlığı = sınavdaki soru sayısı × zorluk çarpanı (iyiyim 0,7 · orta 1 · zayıfım 1,5).
4. Her dersin süresi konularına eşit bölünür, en fazla 50 dakikalık oturumlar yapılır ve dersler döneme eşit yayılır.
5. Bir konuya en az 20 dakika düşmüyorsa (ör. sınava çok az kalmışsa) o konu programa sığmaz ve ayrıca listelenir.
6. Hiçbir gün girilen günlük süreyi aşmaz. Konu günlerinde yaklaşık 15 dakika esneklik payı bırakılır.

Bu sayıların hepsi `planlayici.js` dosyasının en başında sabit olarak duruyor; değiştirmek kolay.

## Veriler hakkında

- 2027 TYT tarihi (19 Haziran 2027) ÖSYM duyurusundan alındı.
- 2027 KPSS Lisans GY-GK tarihi (12 Eylül 2027) ÖSYM 2027 takvimine dayanan haberlerden alındı; ÖSYM sitesinden bir kez daha bakılmalı.
- 2027 LGS tarihi (13 Haziran 2027) MEB 2027 Sınav Uygulama Takvimi'ne dayanan haberlerden alındı.
- Soru sayıları ve sınav süreleri 2026 kılavuzlarına göre yazıldı; 2027 kılavuzları çıkınca kontrol edilmeli.
- Konu listeleri taslaktır; MEB/ÖSYM müfredatına göre gözden geçirilmeli.

Son güncelleme: 12.2026

## GitHub Pages'te yayınlama (ilk kurulum, bir kez)

1. https://github.com/new adresinde yeni depo aç: adı `sinav-calisma-programi`, **Public**, README ekleme.
2. Terminal'de:
   ```
   cd ~/benim-ofis/sinav-calisma-programi
   git init
   git add .
   git commit -m "İlk sürüm"
   git branch -M main
   git remote add origin https://github.com/GokayEfeSen/sinav-calisma-programi.git
   git push -u origin main
   ```
3. GitHub'da depo > **Settings** > **Pages** > **Source** kısmında **GitHub Actions** seç.
4. Depo ana sayfasında **Add file** > **Create new file**. Dosya adı kutusuna `.github/workflows/yayinla.yml` yaz,
   içine Claude'un verdiği `yayinla.yml` dosyasının içeriğini yapıştır ve **Commit changes** de.
   Ardından bilgisayarında `git pull` çalıştır ki bu dosya bilgisayarına da gelsin.
5. **Actions** sekmesinde "Siteyi yayınla" işi yeşil olunca site şu adreste açılır:
   https://gokayefesen.github.io/sinav-calisma-programi/

Sonraki güncellemeler: `git add .`, `git commit -m "ne değişti"`, `git push`. Testler geçmezse site güncellenmez.
