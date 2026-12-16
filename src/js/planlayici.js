// Haftalık çalışma programını hesaplayan SAF fonksiyonlar.
// DOM'a dokunmaz, tarayıcıya veya localStorage'a erişmez; bu yüzden kolayca test edilir.

// Sınava kalan sürenin son %15'i tekrar ve deneme sınavına ayrılır.
export const TEKRAR_ORANI = 0.15;
// Bir konuya ayrılacak en kısa süre (dakika). Süre yetmezse bazı konular programa sığmaz.
export const MIN_KONU_DAKIKA = 20;
// Tek bir oturumun en uzun süresi (dakika). Uzun konular birkaç eşit oturuma bölünür.
export const MAX_OTURUM_DAKIKA = 50;
// Gün sonunda bundan daha az boşluk kalırsa oturum bölünmez, ertesi güne kalır
// (5-10 dakikalık kırıntı oturumlar olmasın diye). Günlük süre 1 saatten azsa uygulanmaz.
export const MIN_PARCA_DAKIKA = 15;
// Zorluk seçimine göre ağırlık çarpanı: zayıf derse daha çok süre ayrılır.
export const ZORLUK_CARPANI = { iyi: 0.7, orta: 1, zayif: 1.5 };

const GUN_ADLARI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const GUN_MS = 24 * 60 * 60 * 1000;

// 'YYYY-MM-DD' metnini saat diliminden bağımsız bir gün sayısına çevirir.
function gunSayisi(tarihMetni) {
  if (typeof tarihMetni !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(tarihMetni)) return NaN;
  const [y, a, g] = tarihMetni.split('-').map(Number);
  const ms = Date.UTC(y, a - 1, g);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return NaN;
  return ms / GUN_MS;
}

function tarihMetni(gun) {
  return new Date(gun * GUN_MS).toISOString().slice(0, 10);
}

// Aynı gün içinde aynı konuya ait oturumları (arka arkaya olmasalar da) tek oturumda birleştirir.
function birlestir(oturumlar) {
  const sonuc = [];
  const yer = new Map();
  for (const o of oturumlar) {
    const anahtar = `${o.tur}|${o.dersId}|${o.konu}`;
    if (yer.has(anahtar)) {
      const i = yer.get(anahtar);
      sonuc[i] = { ...sonuc[i], dakika: sonuc[i].dakika + o.dakika };
    } else {
      yer.set(anahtar, sonuc.length);
      sonuc.push(o);
    }
  }
  return sonuc;
}

function hata(kod, mesaj) {
  return { durum: 'hata', hata: kod, mesaj };
}

/**
 * Sınava kalan gün sayısını verir (iki tarih arasındaki düz fark). Geri sayım için kullanılır.
 */
export function kalanGun(bugun, sinavTarihi) {
  return gunSayisi(sinavTarihi) - gunSayisi(bugun);
}

/**
 * Çalışma programını hesaplar.
 * @param {object} girdi
 * @param {object} girdi.sinav       sinavlar.js içindeki sınav nesnesi
 * @param {string} girdi.sinavTarihi 'YYYY-MM-DD'
 * @param {string} girdi.baslangic   programın başlayacağı gün, 'YYYY-MM-DD'
 * @param {number} girdi.gunlukSaat  günde çalışılacak saat (ör. 3.5)
 * @param {number} girdi.haftalikGun haftada çalışılacak gün (1-7)
 * @param {object} girdi.zorluklar   { dersId: 'iyi' | 'orta' | 'zayif' }, verilmeyen ders 'orta' sayılır
 */
export function programOlustur(girdi) {
  const { sinav, sinavTarihi, baslangic, gunlukSaat, haftalikGun, zorluklar = {} } = girdi || {};

  if (!sinav || !Array.isArray(sinav.dersler) || sinav.dersler.length === 0) {
    return hata('sinav-yok', 'Geçerli bir sınav seçilmedi.');
  }
  const bas = gunSayisi(baslangic);
  const son = gunSayisi(sinavTarihi);
  if (Number.isNaN(bas) || Number.isNaN(son)) {
    return hata('tarih-gecersiz', 'Tarih biçimi YYYY-AA-GG olmalı.');
  }
  if (son <= bas) {
    return hata('sinav-gecmis', 'Sınav tarihi geçmiş ya da bugün. Lütfen ileri bir tarih seç.');
  }
  if (typeof gunlukSaat !== 'number' || !(gunlukSaat > 0)) {
    return hata('sure-yok', 'Günlük çalışma süresi 0\'dan büyük olmalı.');
  }
  if (gunlukSaat > 16) {
    return hata('sure-fazla', 'Günde en fazla 16 saat girilebilir.');
  }
  if (!Number.isInteger(haftalikGun) || haftalikGun < 1 || haftalikGun > 7) {
    return hata('gun-gecersiz', 'Haftada çalışılacak gün 1 ile 7 arasında olmalı.');
  }

  const gunlukDakika = Math.floor(gunlukSaat * 60);

  // 1) Takvim: başlangıçtan sınavdan bir önceki güne kadar. Her 7 günlük blokta ilk
  //    `haftalikGun` gün çalışma günüdür, kalanlar dinlenme günüdür.
  const takvim = [];
  for (let g = bas; g < son; g++) {
    const blokIci = (g - bas) % 7;
    takvim.push({ gun: g, calisma: blokIci < haftalikGun });
  }
  const calismaGunleri = takvim.filter((t) => t.calisma);
  if (calismaGunleri.length === 0) {
    return hata('gun-yok', 'Sınava kadar çalışma günü kalmıyor.');
  }

  // 2) Son %15 tekrar/deneme. En az 2 çalışma günü varsa en az 1 gün tekrara ayrılır.
  let tekrarGunSayisi = Math.round(calismaGunleri.length * TEKRAR_ORANI);
  if (tekrarGunSayisi === 0 && calismaGunleri.length >= 2) tekrarGunSayisi = 1;
  const konuGunleri = calismaGunleri.slice(0, calismaGunleri.length - tekrarGunSayisi);
  const tekrarGunleri = calismaGunleri.slice(calismaGunleri.length - tekrarGunSayisi);

  // 3) Ders ağırlıkları: soru sayısı × zorluk çarpanı.
  const dersler = sinav.dersler.map((d) => {
    const zorluk = ZORLUK_CARPANI[zorluklar[d.id]] ? zorluklar[d.id] : 'orta';
    return { ...d, zorluk, agirlik: d.soruSayisi * ZORLUK_CARPANI[zorluk] };
  });
  const toplamAgirlik = dersler.reduce((t, d) => t + d.agirlik, 0);

  // 4) Konu dakikalarını dağıt (aşağı yuvarlanır, böylece toplam asla bütçeyi aşmaz).
  // Kırıntı oturum kuralı her gün en fazla MIN_PARCA_DAKIKA boşluk bırakabilir; bütçe buna göre
  // ayrılır ki tüm konu oturumları konu günlerine kesin sığsın.
  const minParca = gunlukDakika >= 60 ? MIN_PARCA_DAKIKA : 0;
  const konuButcesi = konuGunleri.length * (gunlukDakika - minParca);
  const yetismeyenKonular = [];
  const dersKuyruklari = dersler.map((d) => {
    const dersDakika = Math.floor((konuButcesi * d.agirlik) / toplamAgirlik);
    const sigan = Math.min(d.konular.length, Math.floor(dersDakika / MIN_KONU_DAKIKA));
    const kuyruk = [];
    if (sigan > 0) {
      const konuDakika = Math.floor(dersDakika / sigan);
      d.konular.slice(0, sigan).forEach((konu) => {
        // Konuyu eşit parçalara böl (ör. 110 dk → 37 + 37 + 36), küçük artık parça kalmasın.
        const parcaSayisi = Math.ceil(konuDakika / MAX_OTURUM_DAKIKA);
        for (let p = 0; p < parcaSayisi; p++) {
          const dakika = Math.floor(konuDakika / parcaSayisi) + (p < konuDakika % parcaSayisi ? 1 : 0);
          kuyruk.push({ dersId: d.id, ders: d.ad, konu, dakika, tur: 'konu' });
        }
      });
    }
    d.konular.slice(sigan).forEach((konu) => yetismeyenKonular.push({ dersId: d.id, ders: d.ad, konu }));
    return kuyruk;
  });

  // 5) Oturumları dersler arasında karıştır: her dersin oturumları tüm döneme eşit yayılsın.
  //    (Az soruluk dersler ilk haftalarda bitip sonra hiç görülmemesin diye.)
  //    Her oturuma kendi dersi içindeki konumu (0-1 arası) verilir ve hepsi bu konuma göre sıralanır.
  const sirali = dersKuyruklari
    .flatMap((k, dersSira) => k.map((o, j) => ({ o, konum: (j + 0.5) / k.length, dersSira })))
    .sort((a, b) => a.konum - b.konum || a.dersSira - b.dersSira)
    .map((x) => x.o);

  // 6) Konu günlerini doldur. Sığmayan oturum bölünür ve kalanı ertesi güne geçer.
  //    Bölünen iki parça da en az `minParca` dakika olmalı; olmuyorsa gün o oturum olmadan biter.
  const gunListeleri = konuGunleri.map(() => []);
  const bosluklar = konuGunleri.map(() => gunlukDakika);
  let i = 0;
  konuGunleri.forEach((_, gi) => {
    while (bosluklar[gi] > 0 && i < sirali.length) {
      const o = sirali[i];
      const bos = bosluklar[gi];
      if (o.dakika <= bos) {
        gunListeleri[gi].push(o); bosluklar[gi] -= o.dakika; i++;
        continue;
      }
      // Bölünecek: ilk parça en fazla `bos`, ikinci parça en az `minParca` olsun.
      const ilkParca = Math.min(bos, o.dakika - minParca);
      if (ilkParca < Math.max(minParca, 1)) break;
      gunListeleri[gi].push({ ...o, dakika: ilkParca });
      sirali[i] = { ...o, dakika: o.dakika - ilkParca };
      bosluklar[gi] -= ilkParca;
    }
  });
  // Güvence: kırıntı kuralı yüzünden sığmayan oturum kaldıysa, sondan başlayarak boşluklara yerleştir.
  for (let gi = konuGunleri.length - 1; gi >= 0 && i < sirali.length; gi--) {
    while (bosluklar[gi] > 0 && i < sirali.length) {
      const o = sirali[i];
      const dk = Math.min(o.dakika, bosluklar[gi]);
      gunListeleri[gi].push({ ...o, dakika: dk });
      bosluklar[gi] -= dk;
      if (dk === o.dakika) i++; else sirali[i] = { ...o, dakika: o.dakika - dk };
    }
  }
  const gunPlanlari = new Map();
  konuGunleri.forEach((kg, gi) => gunPlanlari.set(kg.gun, birlestir(gunListeleri[gi])));

  // 7) Tekrar günleri: sırayla bir gün deneme sınavı + analiz, bir gün ağırlığa göre genel tekrar.
  tekrarGunleri.forEach((tg, sira) => {
    const oturumlar = [];
    if (sira % 2 === 0) {
      const denemeDk = Math.min(sinav.sureDakika || 120, gunlukDakika);
      oturumlar.push({ dersId: 'deneme', ders: 'Deneme sınavı', konu: `${sinav.ad} denemesi`, dakika: denemeDk, tur: 'deneme' });
      if (gunlukDakika - denemeDk > 0) {
        oturumlar.push({ dersId: 'deneme', ders: 'Deneme analizi', konu: 'Yanlış ve boş soruların tekrarı', dakika: gunlukDakika - denemeDk, tur: 'tekrar' });
      }
    } else {
      // Payı en az MIN_PARCA_DAKIKA olan derslere ayrı oturum; kalan süre "diğer dersler"e.
      let dagitilan = 0;
      dersler.forEach((d) => {
        const dk = Math.floor((gunlukDakika * d.agirlik) / toplamAgirlik);
        if (dk >= MIN_PARCA_DAKIKA) { oturumlar.push({ dersId: d.id, ders: d.ad, konu: 'Genel tekrar', dakika: dk, tur: 'tekrar' }); dagitilan += dk; }
      });
      if (gunlukDakika - dagitilan > 0) {
        oturumlar.push({ dersId: 'genel', ders: oturumlar.length ? 'Diğer dersler' : 'Genel tekrar', konu: 'Genel tekrar', dakika: gunlukDakika - dagitilan, tur: 'tekrar' });
      }
    }
    gunPlanlari.set(tg.gun, oturumlar);
  });

  // 8) Haftalara böl.
  const haftalar = [];
  takvim.forEach((t, idx) => {
    const haftaNo = Math.floor(idx / 7) + 1;
    if (!haftalar[haftaNo - 1]) {
      haftalar[haftaNo - 1] = { no: haftaNo, baslangic: tarihMetni(t.gun), gunler: [] };
    }
    const oturumlar = gunPlanlari.get(t.gun) || [];
    haftalar[haftaNo - 1].gunler.push({
      tarih: tarihMetni(t.gun),
      gunAdi: GUN_ADLARI[new Date(t.gun * GUN_MS).getUTCDay()],
      dinlenme: !t.calisma,
      tekrarDonemi: tekrarGunleri.some((tg) => tg.gun === t.gun),
      oturumlar,
      toplamDakika: oturumlar.reduce((s, o) => s + o.dakika, 0),
    });
  });

  // 9) Özet.
  const dersDakikalari = {};
  let konuDakika = 0;
  let tekrarDakika = 0;
  for (const h of haftalar) for (const g of h.gunler) for (const o of g.oturumlar) {
    dersDakikalari[o.dersId] = (dersDakikalari[o.dersId] || 0) + o.dakika;
    if (o.tur === 'konu') konuDakika += o.dakika; else tekrarDakika += o.dakika;
  }

  return {
    durum: 'tamam',
    haftalar,
    ozet: {
      kalanGun: son - bas,
      calismaGunu: calismaGunleri.length,
      tekrarGunu: tekrarGunleri.length,
      gunlukDakika,
      konuDakika,
      tekrarDakika,
      dersDakikalari,
      yetismeyenKonular,
    },
  };
}
