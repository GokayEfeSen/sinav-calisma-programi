// "Program oluştur" sayfasının davranışı: formu doldurur, planlayıcıyı çağırır, sonucu çizer.
import { SINAVLAR, SON_GUNCELLEME } from './sinavlar.js';
import { programOlustur } from './planlayici.js';
import { veriOku, ayarlariKaydet, depolamaKullanilabilir } from './depolama.js';
import { bugunMetni, tarihYazi, sureYazi, geriSayimCiz, el } from './ortak.js';

const ZORLUK_SECENEKLERI = [
  ['iyi', 'İyiyim'],
  ['orta', 'Orta'],
  ['zayif', 'Zayıfım'],
];
const form = document.getElementById('program-formu');
const sinavSecim = document.getElementById('sinav');
const tarihGirdi = document.getElementById('sinav-tarihi');
const tarihNotu = document.getElementById('tarih-notu');
const zorlukKap = document.getElementById('zorluklar');
const formHata = document.getElementById('form-hata');
const sonuc = document.getElementById('sonuc');

document.getElementById('son-guncelleme').textContent = SON_GUNCELLEME;

// Sınav listesi
for (const s of Object.values(SINAVLAR)) sinavSecim.append(el('option', { value: s.id, text: s.ad }));

function seciliSinav() {
  return SINAVLAR[sinavSecim.value];
}

function sinavDegisti(kayitliZorluklar = {}) {
  const s = seciliSinav();
  tarihGirdi.value = s.tarih;
  tarihGirdi.min = bugunMetni();
  tarihNotu.textContent = s.tarihDogrulandi
    ? `${s.tarihYili} sınav tarihi, kaynak: ${s.tarihKaynak}. İstersen değiştirebilirsin.`
    : 'Tarih henüz açıklanmadı, tahmini. Kesin tarih açıklanınca güncellenecek.';

  zorlukKap.replaceChildren();
  for (const d of s.dersler) {
    const secenekler = el('div', { class: 'secenekler' });
    for (const [deger, yazi] of ZORLUK_SECENEKLERI) {
      const radyo = el('input', { type: 'radio', name: `zorluk-${d.id}`, value: deger });
      radyo.checked = (kayitliZorluklar[d.id] || 'orta') === deger;
      secenekler.append(el('label', {}, radyo, yazi));
    }
    zorlukKap.append(el('fieldset', { class: 'zorluk-satir' },
      el('legend', { text: `${d.ad} (${d.soruSayisi} soru)` }), secenekler));
  }
}

function formuOku() {
  const s = seciliSinav();
  const zorluklar = {};
  for (const d of s.dersler) {
    const secili = form.querySelector(`input[name="zorluk-${d.id}"]:checked`);
    zorluklar[d.id] = secili ? secili.value : 'orta';
  }
  return {
    sinavId: s.id,
    sinavTarihi: tarihGirdi.value,
    gunlukSaat: Number(String(form.gunlukSaat.value).replace(',', '.')),
    haftalikGun: Number(form.haftalikGun.value),
    zorluklar,
  };
}

function hataGoster(mesaj) {
  formHata.textContent = mesaj;
  formHata.hidden = false;
  sonuc.hidden = true;
}

function olustur(ayarlar, kaydet = true) {
  formHata.hidden = true;
  const sinav = SINAVLAR[ayarlar.sinavId];
  const plan = programOlustur({ ...ayarlar, sinav, baslangic: bugunMetni() });
  if (plan.durum !== 'tamam') {
    hataGoster(plan.mesaj);
    return false;
  }
  if (kaydet) ayarlariKaydet(ayarlar);
  sonucCiz(plan, sinav, ayarlar);
  return true;
}

function sonucCiz(plan, sinav, ayarlar) {
  const o = plan.ozet;
  const toplamDakika = o.konuDakika + o.tekrarDakika;
  geriSayimCiz(document.getElementById('geri-sayim'), ayarlar.sinavTarihi, toplamDakika);

  const tekrarBaslangic = plan.haftalar.flatMap((h) => h.gunler).find((g) => g.tekrarDonemi);
  const ozet = document.getElementById('ozet');
  ozet.replaceChildren(
    el('li', { text: `${sinav.ad}, sınav tarihi ${tarihYazi(ayarlar.sinavTarihi)}` }),
    sinav.aytTarih ? el('li', { text: `${sinav.aytTarih === sinav.tarih ? '' : `AYT/YDT günü ${tarihYazi(sinav.aytTarih)}. `}Program, TYT gününe kadar TYT ve alan derslerini birlikte planlar.` }) : null,
    el('li', { text: `${o.calismaGunu} çalışma günü, günde ${sureYazi(o.gunlukDakika)}` }),
    tekrarBaslangic ? el('li', { text: `${tarihYazi(tekrarBaslangic.tarih)} itibarıyla tekrar ve deneme dönemi başlıyor (${o.tekrarGunu} gün)` }) : null,
  );

  const notlar = document.getElementById('sonuc-notlari');
  notlar.replaceChildren();
  if (o.yetismeyenKonular.length) {
    const liste = el('ul', {}, ...o.yetismeyenKonular.slice(0, 15).map((k) => el('li', { text: `${k.ders}: ${k.konu}` })));
    if (o.yetismeyenKonular.length > 15) liste.append(el('li', { text: `ve ${o.yetismeyenKonular.length - 15} konu daha` }));
    notlar.append(el('div', { class: 'not' },
      el('p', { text: `Kalan sürede ${o.yetismeyenKonular.length} konuya yer kalmadı. Günlük süreyi artırmayı ya da bu konuları bildiğin konulardan seçmeyi düşünebilirsin:` }),
      liste));
  }
  if (sinav.konularTaslak) {
    notlar.append(el('p', { class: 'soluk', text: 'Konu listesi taslaktır; MEB ve ÖSYM müfredatına göre gözden geçirilmektedir.' }));
  }

  const kap = document.getElementById('haftalar');
  kap.replaceChildren();
  plan.haftalar.forEach((h, i) => {
    const ilk = h.gunler[0].tarih;
    const son = h.gunler[h.gunler.length - 1].tarih;
    const haftaDakika = h.gunler.reduce((t, g) => t + g.toplamDakika, 0);
    const details = el('details', { class: 'hafta' },
      el('summary', { text: `${h.no}. hafta · ${tarihYazi(ilk, false)} – ${tarihYazi(son, false)} · ${sureYazi(haftaDakika)}` }));
    details.open = i === 0;
    const ic = el('div', { class: 'hafta-ic' });
    for (const g of h.gunler) ic.append(gunKarti(g));
    details.append(ic);
    kap.append(details);
  });

  sonuc.hidden = false;
}

function gunKarti(g) {
  const kart = el('article', { class: g.dinlenme ? 'gun dinlenme' : 'gun' },
    el('div', { class: 'gun-baslik' },
      el('h3', { text: `${g.gunAdi}, ${tarihYazi(g.tarih, false)}` }),
      el('span', { class: 'oturum-sure', text: g.dinlenme ? '' : sureYazi(g.toplamDakika) })));
  if (g.dinlenme) {
    kart.append(el('p', { text: 'Dinlenme günü' }));
    return kart;
  }
  const liste = el('ul', { class: 'oturumlar' });
  for (const o of g.oturumlar) {
    const etiket = o.tur === 'deneme' ? el('span', { class: 'etiket deneme', text: 'Deneme' })
      : o.tur === 'tekrar' ? el('span', { class: 'etiket tekrar', text: 'Tekrar' }) : null;
    liste.append(el('li', {},
      el('span', {}, el('span', { class: 'oturum-ders', text: o.ders }), etiket, el('br'), o.konu),
      el('span', { class: 'oturum-sure', text: sureYazi(o.dakika) })));
  }
  kart.append(liste);
  return kart;
}

// Olaylar
sinavSecim.addEventListener('change', () => sinavDegisti());
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (olustur(formuOku())) document.getElementById('sonuc-baslik').scrollIntoView({ behavior: 'smooth' });
});

document.getElementById('tumunu-ac').addEventListener('click', (e) => {
  const hepsiAcik = [...document.querySelectorAll('details.hafta')].every((d) => d.open);
  document.querySelectorAll('details.hafta').forEach((d) => { d.open = !hepsiAcik; });
  e.currentTarget.textContent = hepsiAcik ? 'Tüm haftaları aç' : 'Haftaları kapat';
});

// Yazdırırken kapalı haftalar da basılsın diye hepsi açılır, sonra eski hâline döner.
let oncekiDurum = [];
window.addEventListener('beforeprint', () => {
  oncekiDurum = [...document.querySelectorAll('details.hafta')].map((d) => d.open);
  document.querySelectorAll('details.hafta').forEach((d) => { d.open = true; });
});
window.addEventListener('afterprint', () => {
  document.querySelectorAll('details.hafta').forEach((d, i) => { d.open = oncekiDurum[i] ?? d.open; });
});
document.getElementById('yazdir').addEventListener('click', () => window.print());

// Açılış: daha önce kaydedilmiş ayar varsa formu doldur ve programı bugünden itibaren yeniden hesapla.
const kayit = veriOku().ayarlar;
if (kayit && SINAVLAR[kayit.sinavId]) {
  sinavSecim.value = kayit.sinavId;
  sinavDegisti(kayit.zorluklar || {});
  if (kayit.sinavTarihi) tarihGirdi.value = kayit.sinavTarihi;
  if (kayit.gunlukSaat) form.gunlukSaat.value = kayit.gunlukSaat;
  if (kayit.haftalikGun) form.haftalikGun.value = String(kayit.haftalikGun);
  olustur(formuOku(), false);
} else {
  sinavDegisti();
}

if (!depolamaKullanilabilir()) {
  form.prepend(el('p', { class: 'not', text: 'Tarayıcın kayıt yapmaya izin vermiyor (ör. gizli sekme). Program oluşturulur ama sayfayı kapatınca ayarların silinir.' }));
}
