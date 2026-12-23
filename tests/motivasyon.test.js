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
