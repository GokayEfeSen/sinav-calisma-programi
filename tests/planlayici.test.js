// Planlayıcı testleri. Çalıştırmak için klasörde: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { programOlustur, kalanGun, TEKRAR_ORANI } from '../src/js/planlayici.js';
import { SINAVLAR } from '../src/js/sinavlar.js';

const TYT = SINAVLAR.tyt;

function tumGunler(sonuc) {
  return sonuc.haftalar.flatMap((h) => h.gunler);
}

// Her senaryoda geçerli olması gereken kural: hiçbir gün girilen günlük süreyi aşmaz.
function gunlukSureAsilmiyor(sonuc, gunlukSaat) {
  for (const g of tumGunler(sonuc)) {
    assert.ok(g.toplamDakika <= gunlukSaat * 60, `${g.tarih} günü ${g.toplamDakika} dk, sınır ${gunlukSaat * 60} dk`);
    for (const o of g.oturumlar) assert.ok(o.dakika > 0, 'boş oturum olmamalı');
    if (g.dinlenme) assert.equal(g.oturumlar.length, 0, 'dinlenme gününde ders olmamalı');
  }
}

test('1) normal durum: 120 gün, günde 4 saat, haftada 6 gün', () => {
  const s = programOlustur({
    sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-02-19',
    gunlukSaat: 4, haftalikGun: 6,
    zorluklar: { matematik: 'zayif', turkce: 'iyi' },
  });
  assert.equal(s.durum, 'tamam');
  gunlukSureAsilmiyor(s, 4);
  // Tüm konular programa sığmalı.
  assert.equal(s.ozet.yetismeyenKonular.length, 0);
  const konular = new Set(tumGunler(s).flatMap((g) => g.oturumlar).filter((o) => o.tur === 'konu').map((o) => o.konu));
  const beklenen = TYT.dersler.reduce((t, d) => t + d.konular.length, 0);
  assert.equal(konular.size, beklenen);
  // Zayıf ders (Matematik) aynı soru sayılı iyi dersten (Türkçe) daha çok süre almalı.
  assert.ok(s.ozet.dersDakikalari.matematik > s.ozet.dersDakikalari.turkce);
  // Tekrar günleri çalışma günlerinin yaklaşık %15'i ve programın sonunda.
  assert.equal(s.ozet.tekrarGunu, Math.round(s.ozet.calismaGunu * TEKRAR_ORANI));
  const calisma = tumGunler(s).filter((g) => !g.dinlenme);
  const sonTekrarlar = calisma.slice(-s.ozet.tekrarGunu);
  assert.ok(sonTekrarlar.every((g) => g.tekrarDonemi));
  assert.ok(calisma.slice(0, -s.ozet.tekrarGunu).every((g) => !g.tekrarDonemi));
});

test('2) sınava 1 hafta kalmış', () => {
  const s = programOlustur({
    sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-06-12',
    gunlukSaat: 5, haftalikGun: 7,
  });
  assert.equal(s.durum, 'tamam');
  gunlukSureAsilmiyor(s, 5);
  assert.equal(s.haftalar.length, 1);
  assert.ok(s.ozet.tekrarGunu >= 1, 'en az bir deneme/tekrar günü olmalı');
  // Bir haftada her konu sığmaz; sığmayanlar özette listelenmeli.
  assert.ok(s.ozet.yetismeyenKonular.length > 0);
  assert.ok(tumGunler(s).some((g) => g.oturumlar.some((o) => o.tur === 'deneme')));
});

test('3) sınav tarihi geçmiş', () => {
  const s = programOlustur({
    sinav: TYT, sinavTarihi: '2026-06-20', baslangic: '2026-12-16',
    gunlukSaat: 3, haftalikGun: 5,
  });
  assert.equal(s.durum, 'hata');
  assert.equal(s.hata, 'sinav-gecmis');
  // Sınav bugünse de hata verilmeli.
  assert.equal(programOlustur({ sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-06-19', gunlukSaat: 3, haftalikGun: 5 }).hata, 'sinav-gecmis');
});

test('4) günde 0 saat girilmiş', () => {
  for (const gunlukSaat of [0, -2, NaN, undefined]) {
    const s = programOlustur({ sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-01-01', gunlukSaat, haftalikGun: 5 });
    assert.equal(s.durum, 'hata');
    assert.equal(s.hata, 'sure-yok');
  }
});

test('5) tüm derslerde "zayıfım" seçilmiş', () => {
  const zorluklar = Object.fromEntries(TYT.dersler.map((d) => [d.id, 'zayif']));
  const s = programOlustur({
    sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-01-04',
    gunlukSaat: 3, haftalikGun: 5, zorluklar,
  });
  assert.equal(s.durum, 'tamam');
  gunlukSureAsilmiyor(s, 3);
  // Hepsi zayıfsa dağılım yine soru sayısına göre olmalı: Türkçe (40 soru) > Fizik (7 soru).
  assert.ok(s.ozet.dersDakikalari.turkce > s.ozet.dersDakikalari.fizik);
  // Toplam süre bütçeyi aşmamalı.
  assert.ok(s.ozet.konuDakika + s.ozet.tekrarDakika <= s.ozet.calismaGunu * 180);
});

test('ek: haftada 5 gün seçilince her haftada 2 dinlenme günü olur', () => {
  const s = programOlustur({ sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2027-03-01', gunlukSaat: 2.5, haftalikGun: 5 });
  assert.equal(s.durum, 'tamam');
  gunlukSureAsilmiyor(s, 2.5);
  const tamHaftalar = s.haftalar.filter((h) => h.gunler.length === 7);
  assert.ok(tamHaftalar.every((h) => h.gunler.filter((g) => g.dinlenme).length === 2));
});

test('ek: geri sayım', () => {
  assert.equal(kalanGun('2026-12-16', '2027-06-19'), 185);
});

test('ek: tüm konu oturumları konu günlerine sığar ve 15 dakikadan kısa kırıntı oturum yoktur', () => {
  const s = programOlustur({ sinav: TYT, sinavTarihi: '2027-06-19', baslangic: '2026-12-21', gunlukSaat: 3, haftalikGun: 6, zorluklar: { matematik: 'zayif' } });
  const planlanan = tumGunler(s).flatMap((g) => g.oturumlar).filter((o) => o.tur === 'konu').reduce((t, o) => t + o.dakika, 0);
  assert.equal(planlanan, s.ozet.konuDakika);
  const konular = new Set(tumGunler(s).flatMap((g) => g.oturumlar).filter((o) => o.tur === 'konu').map((o) => o.konu));
  assert.equal(konular.size, TYT.dersler.reduce((t, d) => t + d.konular.length, 0));
  // Bölünen oturumlar dışında (gün sonu/başı) kısa oturum olmamalı.
  const kisa = tumGunler(s).flatMap((g) => g.oturumlar).filter((o) => o.dakika < 15);
  assert.equal(kisa.length, 0, `kısa oturum sayısı: ${kisa.length}`);
});

test('ek: KPSS ve LGS için de program oluşur, süre aşılmaz ve tüm konular sığar', () => {
  for (const [id, bas] of [['kpss', '2027-01-04'], ['lgs', '2027-01-04']]) {
    const s = programOlustur({ sinav: SINAVLAR[id], sinavTarihi: SINAVLAR[id].tarih, baslangic: bas, gunlukSaat: 2, haftalikGun: 5 });
    assert.equal(s.durum, 'tamam', id);
    gunlukSureAsilmiyor(s, 2);
    assert.equal(s.ozet.yetismeyenKonular.length, 0, id);
  }
});

test('ek: sinavlar.js tutarlı (tarih biçimi, kaynak, benzersiz ders kimlikleri)', () => {
  for (const s of Object.values(SINAVLAR)) {
    assert.match(s.tarih, /^\d{4}-\d{2}-\d{2}$/, s.id);
    assert.ok(s.tarihKaynak && s.tarihYili, `${s.id} için kaynak ve yıl yazılmalı`);
    const idler = s.dersler.map((d) => d.id);
    assert.equal(new Set(idler).size, idler.length, `${s.id} ders kimlikleri benzersiz olmalı`);
    for (const d of s.dersler) assert.ok(d.soruSayisi > 0 && d.konular.length > 0, `${s.id}/${d.id}`);
  }
});

test('ek: YKS alanları (TYT + AYT/YDT) için program oluşur, süre aşılmaz, ders kimlikleri benzersiz', () => {
  for (const id of ['yks-say', 'yks-ea', 'yks-soz', 'yks-dil']) {
    const sinav = SINAVLAR[id];
    assert.ok(sinav, id);
    // TYT dersleri de programda olmalı
    assert.ok(sinav.dersler.some((d) => d.id === 'turkce'), `${id} TYT Türkçe içermeli`);
    const s = programOlustur({ sinav, sinavTarihi: sinav.tarih, baslangic: '2027-01-04', gunlukSaat: 4, haftalikGun: 6, zorluklar: { 'ayt-matematik': 'zayif' } });
    assert.equal(s.durum, 'tamam', id);
    gunlukSureAsilmiyor(s, 4);
  }
});
