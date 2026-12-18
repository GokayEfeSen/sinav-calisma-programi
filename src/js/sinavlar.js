// Sınav tarihleri, ders ve konu listeleri.
// KURAL (CLAUDE.md, Bölüm 7): Her değerin yanında hangi yıl için geçerli olduğu ve kaynağı yazar.
// Emin olunmayan değerler "DOĞRULANMALI" diye işaretlenir ve sitede resmîymiş gibi gösterilmez.

export const SON_GUNCELLEME = '12.2026';

export const SINAVLAR = {
  tyt: {
    id: 'tyt',
    ad: 'YKS - TYT (Temel Yeterlilik Testi)',
    // 2027 YKS: TYT 19 Haziran 2027 Cumartesi, AYT ve YDT 20 Haziran 2027 Pazar.
    // Kaynak: ÖSYM duyurusu "YKS 19-20 Haziran 2027'de yapılacak" (osym.gov.tr), Aralık 2026'da kontrol edildi.
    tarih: '2027-06-19',
    tarihYili: 2027,
    tarihKaynak: 'ÖSYM duyurusu (osym.gov.tr), 2027 YKS',
    tarihDogrulandi: true,
    // Sınav süresi ve soru sayıları: ÖSYM YKS kılavuzu (2026). 2027 kılavuzu çıkınca DOĞRULANMALI.
    sureDakika: 165,
    // Net hesabı: 4 yanlış 1 doğruyu götürür. Kaynak: ÖSYM YKS kılavuzu (puanlama bölümü). 2027 kılavuzundan DOĞRULANMALI
    yanlisGoturu: 4,
    soruSayilariDogrulandi: false,
    // Konu listeleri TASLAK: MEB ortaöğretim programı ve ÖSYM kılavuzuna göre gözden geçirilmeli. DOĞRULANMALI
    konularTaslak: true,
    dersler: [
      {
        id: 'turkce', ad: 'Türkçe', soruSayisi: 40,
        konular: [
          'Sözcükte anlam', 'Cümlede anlam', 'Paragraf', 'Ses bilgisi', 'Yazım kuralları',
          'Noktalama işaretleri', 'Sözcük yapısı', 'Sözcük türleri', 'Fiiller ve fiilimsiler',
          'Cümlenin ögeleri', 'Cümle türleri', 'Anlatım bozuklukları',
        ],
      },
      {
        // Temel Matematik testi geometri sorularını da kapsar.
        id: 'matematik', ad: 'Temel Matematik', soruSayisi: 40,
        konular: [
          'Temel kavramlar', 'Sayı basamakları', 'Bölme ve bölünebilme', 'EBOB ve EKOK',
          'Rasyonel sayılar', 'Basit eşitsizlikler', 'Mutlak değer', 'Üslü sayılar', 'Köklü sayılar',
          'Çarpanlara ayırma', 'Oran ve orantı', 'Denklem çözme',
          'Problemler: sayı, kesir, yaş', 'Problemler: yüzde, kâr-zarar, karışım',
          'Problemler: hareket, işçi, grafik', 'Kümeler', 'Mantık', 'Fonksiyonlar', 'Polinomlar',
          'Permütasyon ve kombinasyon', 'Olasılık', 'Veri ve istatistik',
          'Doğruda ve üçgende açılar', 'Özel üçgenler', 'Üçgende alan ve benzerlik',
          'Çokgenler ve dörtgenler', 'Çember ve daire', 'Analitik geometri', 'Katı cisimler',
        ],
      },
      {
        id: 'fizik', ad: 'Fizik', soruSayisi: 7,
        konular: [
          'Fizik bilimine giriş', 'Madde ve özellikleri', 'Hareket ve kuvvet', 'Enerji',
          'Isı ve sıcaklık', 'Elektrostatik', 'Elektrik akımı ve devreler',
          'Basınç ve kaldırma kuvveti', 'Dalgalar', 'Optik',
        ],
      },
      {
        id: 'kimya', ad: 'Kimya', soruSayisi: 7,
        konular: [
          'Kimya bilimi', 'Atom ve periyodik sistem', 'Kimyasal türler arası etkileşimler',
          'Maddenin halleri', 'Kimyanın temel kanunları', 'Kimyasal hesaplamalar', 'Karışımlar',
          'Asitler, bazlar ve tuzlar', 'Kimya her yerde',
        ],
      },
      {
        id: 'biyoloji', ad: 'Biyoloji', soruSayisi: 6,
        konular: [
          'Canlıların ortak özellikleri', 'Canlıların temel bileşenleri', 'Hücre ve organeller',
          'Canlıların sınıflandırılması', 'Hücre bölünmeleri', 'Kalıtım', 'Ekosistem ekolojisi',
        ],
      },
      {
        id: 'tarih', ad: 'Tarih', soruSayisi: 5,
        konular: [
          'Tarih bilimi ve zaman', 'İlk Çağ uygarlıkları', 'İlk Türk devletleri',
          'İslam tarihi ve Türk-İslam devletleri', 'Osmanlı: kuruluş ve yükselme',
          'Osmanlı: duraklama, gerileme, dağılma', 'Kurtuluş Savaşı', 'Atatürk ilke ve inkılapları',
        ],
      },
      {
        id: 'cografya', ad: 'Coğrafya', soruSayisi: 5,
        konular: [
          "Dünya'nın şekli ve hareketleri", 'Harita bilgisi', 'İklim bilgisi', 'Yer şekilleri',
          'Nüfus ve yerleşme', "Türkiye'nin coğrafi özellikleri", 'Bölgeler ve doğal afetler',
        ],
      },
      {
        id: 'felsefe', ad: 'Felsefe', soruSayisi: 5,
        konular: [
          'Felsefeye giriş', 'Bilgi felsefesi', 'Varlık felsefesi', 'Ahlak felsefesi',
          'Sanat, din ve siyaset felsefesi',
        ],
      },
      {
        id: 'din', ad: 'Din Kültürü ve Ahlak Bilgisi', soruSayisi: 5,
        konular: [
          'Bilgi ve inanç', 'Din ve İslam', 'İslam ve ibadet', 'Hz. Muhammed ve gençlik',
          'Din, kültür ve medeniyet',
        ],
      },
    ],
  },
  kpss: {
    id: 'kpss',
    ad: 'KPSS Lisans (Genel Yetenek - Genel Kültür)',
    // 2027 KPSS Lisans GY-GK: 12 Eylül 2027 Pazar. Alan Bilgisi oturumları 18-19 Eylül 2027.
    // Kaynak: ÖSYM 2027 sınav takvimi (dunya.com ve politikam.com haberlerine göre, Aralık 2026'da kontrol edildi).
    // ÖSYM sitesindeki takvim belgesi doğrudan açılamadı; ÖSYM'nin kendi sayfasından bir kez daha bakılmalı.
    tarih: '2027-09-12',
    tarihYili: 2027,
    tarihKaynak: 'ÖSYM 2027 sınav takvimi',
    tarihDogrulandi: true,
    // Toplam 120 soru (60 GY + 60 GK) ve 130 dakika: ÖSYM 2026 KPSS Lisans kılavuzu.
    // Ders bazında dağılım (Türkçe 30, Matematik 30, Tarih 27, Coğrafya 18, Vatandaşlık 9, Güncel 6)
    // kılavuzdaki Tablo-1'den okunamadı. DOĞRULANMALI
    sureDakika: 130,
    // Net hesabı: 4 yanlış 1 doğruyu götürür. Kaynak: ÖSYM KPSS kılavuzu (puanlama bölümü). 2027 kılavuzundan DOĞRULANMALI
    yanlisGoturu: 4,
    soruSayilariDogrulandi: false,
    konularTaslak: true, // DOĞRULANMALI: ÖSYM KPSS kılavuzuna göre gözden geçirilmeli
    dersler: [
      {
        id: 'turkce', ad: 'Türkçe', soruSayisi: 30,
        konular: [
          'Sözcükte anlam', 'Cümlede anlam', 'Paragraf', 'Ses bilgisi', 'Yapı bilgisi', 'Sözcük türleri',
          'Cümlenin ögeleri', 'Yazım ve noktalama', 'Anlatım bozuklukları', 'Sözel mantık',
        ],
      },
      {
        id: 'matematik', ad: 'Matematik', soruSayisi: 30,
        konular: [
          'Temel kavramlar ve sayılar', 'Bölünebilme', 'EBOB ve EKOK', 'Rasyonel ve ondalık sayılar',
          'Üslü ve köklü sayılar', 'Çarpanlara ayırma', 'Oran ve orantı', 'Denklemler',
          'Problemler: sayı, yaş, işçi, hareket', 'Problemler: yüzde, kâr-zarar, faiz', 'Kümeler',
          'Permütasyon, kombinasyon, olasılık', 'Tablo ve grafik yorumlama', 'Sayısal mantık', 'Temel geometri',
        ],
      },
      {
        id: 'tarih', ad: 'Tarih', soruSayisi: 27,
        konular: [
          'İslamiyet öncesi Türk tarihi', 'İlk Türk-İslam devletleri', 'Osmanlı: kuruluş ve yükselme',
          'Osmanlı kültür ve medeniyeti', 'Osmanlı: duraklama ve gerileme', 'Osmanlı: dağılma dönemi',
          'Kurtuluş Savaşı hazırlık dönemi', 'Kurtuluş Savaşı', 'Atatürk ilke ve inkılapları',
          'Atatürk dönemi iç ve dış politika', 'Çağdaş Türk ve dünya tarihi',
        ],
      },
      {
        id: 'cografya', ad: 'Coğrafya', soruSayisi: 18,
        konular: [
          "Türkiye'nin coğrafi konumu", 'Yer şekilleri', 'İklim ve bitki örtüsü', 'Nüfus ve yerleşme',
          'Tarım ve hayvancılık', 'Madenler ve enerji kaynakları', 'Sanayi, ticaret, ulaşım ve turizm',
          "Türkiye'nin bölgeleri",
        ],
      },
      {
        id: 'vatandaslik', ad: 'Vatandaşlık', soruSayisi: 9,
        konular: [
          'Hukukun temel kavramları', 'Anayasal gelişmeler', '1982 Anayasası temel ilkeleri',
          'Temel hak ve özgürlükler', 'Yasama', 'Yürütme', 'Yargı', 'İdare hukuku',
        ],
      },
      {
        id: 'guncel', ad: 'Güncel Bilgiler', soruSayisi: 6,
        konular: [
          'Güncel olaylar', 'Uluslararası kuruluşlar', 'Kültür, sanat ve spor', 'Bilim ve teknoloji gelişmeleri',
        ],
      },
    ],
  },
  lgs: {
    id: 'lgs',
    ad: 'LGS (Liselere Geçiş Sınavı)',
    // 2027 LGS merkezî sınavı: 13 Haziran 2027 Pazar.
    // Kaynak: MEB Ölçme, Değerlendirme ve Sınav Hizmetleri Genel Müdürlüğü "2027 Yılı Sınav Uygulama Takvimi"
    // (egitim.net.tr ve timeturk.com haberlerine göre, Aralık 2026'da kontrol edildi).
    tarih: '2027-06-13',
    tarihYili: 2027,
    tarihKaynak: 'MEB 2027 Yılı Sınav Uygulama Takvimi',
    tarihDogrulandi: true,
    // 90 soru: sözel oturum 50 soru / 75 dk, sayısal oturum 40 soru / 80 dk (2026 yapısı).
    // 2027 kılavuzu henüz yayımlanmadı. Ders bazında dağılım (Türkçe 20, İnkılap 10, Din 10,
    // Yabancı Dil 10, Matematik 20, Fen 20) DOĞRULANMALI
    sureDakika: 155,
    // Net hesabı: 3 yanlış 1 doğruyu götürür. Kaynak: MEB LGS e-kılavuzu (puanlama). 2027 kılavuzundan DOĞRULANMALI
    yanlisGoturu: 3,
    soruSayilariDogrulandi: false,
    konularTaslak: true, // DOĞRULANMALI: MEB 8. sınıf öğretim programlarına göre gözden geçirilmeli
    dersler: [
      {
        id: 'turkce', ad: 'Türkçe', soruSayisi: 20,
        konular: [
          'Sözcükte anlam', 'Cümlede anlam', 'Paragraf', 'Fiilimsiler', 'Cümlenin ögeleri', 'Fiilde çatı',
          'Cümle türleri', 'Yazım kuralları', 'Noktalama işaretleri', 'Anlatım bozuklukları', 'Söz sanatları',
          'Metin türleri', 'Görsel ve grafik okuma',
        ],
      },
      {
        id: 'matematik', ad: 'Matematik', soruSayisi: 20,
        konular: [
          'Çarpanlar ve katlar', 'Üslü ifadeler', 'Kareköklü ifadeler', 'Veri analizi',
          'Basit olayların olma olasılığı', 'Cebirsel ifadeler ve özdeşlikler', 'Doğrusal denklemler',
          'Eşitsizlikler', 'Üçgenler', 'Eşlik ve benzerlik', 'Dönüşüm geometrisi', 'Geometrik cisimler',
        ],
      },
      {
        id: 'fen', ad: 'Fen Bilimleri', soruSayisi: 20,
        konular: [
          'Mevsimler ve iklim', 'DNA ve genetik kod', 'Basınç', 'Madde ve endüstri', 'Basit makineler',
          'Enerji dönüşümleri ve çevre bilimi', 'Elektrik yükleri ve elektrik enerjisi',
        ],
      },
      {
        id: 'inkilap', ad: 'T.C. İnkılap Tarihi ve Atatürkçülük', soruSayisi: 10,
        konular: [
          'Bir kahraman doğuyor', 'Millî uyanış', 'Ya istiklal ya ölüm: Kurtuluş Savaşı',
          'Atatürkçülük ve çağdaşlaşan Türkiye', 'Demokratikleşme çabaları', 'Atatürk dönemi dış politika',
          "Atatürk'ün ölümü ve sonrası",
        ],
      },
      {
        id: 'din', ad: 'Din Kültürü ve Ahlak Bilgisi', soruSayisi: 10,
        konular: [
          'Kader inancı', 'Zekât ve sadaka', 'Din ve hayat', "Hz. Muhammed'in örnekliği",
          "Kur'an-ı Kerim ve özellikleri",
        ],
      },
      {
        id: 'ingilizce', ad: 'Yabancı Dil (İngilizce)', soruSayisi: 10,
        konular: [
          'Friendship', 'Teen life', 'In the kitchen', 'On the phone', 'The Internet', 'Adventures',
          'Tourism', 'Chores', 'Science', 'Natural forces',
        ],
      },
    ],
  },
};
