import { test } from 'node:test';
import assert from 'node:assert/strict';

import { izinliBoslukHesapla, rozetDurumu, seriHesapla } from '../src/js/motivasyon.js';

test('seri: hiç aktif gün yoksa 0', () => {
  assert.deepEqual(seriHesapla([], '2027-01-10'), { simdiki: 0, enUzun: 0, bugunAktif: false });
});

test('seri: art arda 3 gün, bugün dahil', () => {
  const s = seriHesapla(['2027-01-08', '2027-01-09', '2027-01-10'], '2027-01-10', 0);
  assert.equal(s.simdiki, 3);
  assert.equal(s.bugunAktif, true);
});

test('seri: bugün henüz çalışılmadıysa dünkü seri kopmaz', () => {
  const s = seriHesapla(['2027-01-08', '2027-01-09'], '2027-01-10', 0);
  assert.equal(s.simdiki, 2);
  assert.equal(s.bugunAktif, false);
});

test('seri: izin verilenden uzun ara seriyi koparır, en uzun seri saklanır', () => {
  const g = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-08'];
  const s = seriHesapla(g, '2027-01-08', 1);
  assert.equal(s.simdiki, 1);
  assert.equal(s.enUzun, 4);
  // Bir dinlenme günü (1 gün ara) affedilir ama seriye eklenmez.
  assert.equal(seriHesapla(['2027-01-01', '2027-01-03'], '2027-01-03', 1).simdiki, 2);
  // Son çalışılan günden sonra 2 gün boş geçtiyse ve izin 1 ise seri 0.
  assert.equal(seriHesapla(['2027-01-01'], '2027-01-04', 1).simdiki, 0);
});

test('seri: tekrarlanan, bozuk ve gelecekteki tarihler yok sayılır', () => {
  const s = seriHesapla(['2027-01-09', '2027-01-09', 'bozuk', '2027-02-01', '2027-01-10'], '2027-01-10', 0);
  assert.equal(s.simdiki, 2);
});

test('rozetler: koşula göre kazanılır', () => {
  const r = rozetDurumu({ aktifGun: 5, enUzunSeri: 7, bitenKonu: 12, odakOturum: 0, odakDakika: 0 });
  const kazanilan = r.filter((x) => x.kazanildi).map((x) => x.id);
  assert.deepEqual(kazanilan, ['ilk-adim', 'seri-3', 'seri-7', 'konu-10']);
  assert.ok(r.every((x) => !('kosul' in x)));
});

test('izinli boşluk: haftada 6 gün → 1, 5 gün → 2, 7 gün → 1', () => {
  assert.equal(izinliBoslukHesapla(6), 1);
  assert.equal(izinliBoslukHesapla(5), 2);
  assert.equal(izinliBoslukHesapla(7), 1);
});

import { sonrakiTekrar, zamaniGelenTekrarlar, zorlukOnerisi } from '../src/js/motivasyon.js';

test('tekrar: 1, 7, 30 gün aralıkları ve bitiş', () => {
  assert.equal(sonrakiTekrar({ sonTarih: '2027-01-10', yapilan: 0 }), '2027-01-11');
  assert.equal(sonrakiTekrar({ sonTarih: '2027-01-11', yapilan: 1 }), '2027-01-18');
  assert.equal(sonrakiTekrar({ sonTarih: '2027-01-18', yapilan: 2 }), '2027-02-17');
  assert.equal(sonrakiTekrar({ sonTarih: '2027-02-17', yapilan: 3 }), null);
  assert.equal(sonrakiTekrar({ sonTarih: 'bozuk', yapilan: 0 }), null);
});

test('tekrar: sadece zamanı gelenler, en çok geciken başta', () => {
  const liste = zamaniGelenTekrarlar(
    [
      { id: 'a', sonTarih: '2027-01-10', yapilan: 0 }, // 11'inde, 4 gün gecikmiş
      { id: 'b', sonTarih: '2027-01-14', yapilan: 0 }, // 15'inde, bugün
      { id: 'c', sonTarih: '2027-01-14', yapilan: 1 }, // 21'inde, henüz değil
      { id: 'd', sonTarih: '2027-01-01', yapilan: 3 }, // bitmiş
    ],
    '2027-01-15',
  );
  assert.deepEqual(liste.map((x) => [x.id, x.gecikme]), [['a', 4], ['b', 0]]);
});

test('öneri: başarı oranına göre zayıf / orta / iyi, az denemede öneri yok', () => {
  const dersler = [
    { id: 'mat', soruSayisi: 40 },
    { id: 'tr', soruSayisi: 40 },
    { id: 'fiz', soruSayisi: 10 },
    { id: 'kim', soruSayisi: 10 },
  ];
  const netler = [
    { mat: 5, tr: 30, fiz: 5, kim: 4 },
    { mat: 10, tr: 32, fiz: 6 },
    { mat: 15, tr: 34, fiz: 5 },
  ];
  const o = zorlukOnerisi(dersler, netler);
  assert.equal(o.mat.zorluk, 'zayif'); // ort. 10/40 = 0.25
  assert.equal(o.tr.zorluk, 'iyi'); // 32/40 = 0.8
  assert.equal(o.fiz.zorluk, 'orta'); // 5.33/10
  assert.equal(o.kim, undefined); // tek deneme
  // Sadece son 3 deneme sayılır.
  const o2 = zorlukOnerisi([{ id: 'mat', soruSayisi: 40 }], [{ mat: 0 }, { mat: 0 }, { mat: 30 }, { mat: 30 }, { mat: 30 }]);
  assert.equal(o2.mat.zorluk, 'iyi');
});
