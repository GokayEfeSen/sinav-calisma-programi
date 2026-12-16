// depolama.js testleri. Gerçek tarayıcı yerine bellekte çalışan sahte bir depo kullanılır.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ANAHTAR, veriOku, ayarlariKaydet, konuIsaretle, bitenKonular, konuAnahtari,
  yedekMetni, yedektenYukle, depolamaKullanilabilir,
} from '../src/js/depolama.js';

function sahteDepo() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

test('boş depoda boş veri döner', () => {
  const d = sahteDepo();
  assert.deepEqual(veriOku(d), { surum: 1, ayarlar: null, bitenKonular: {} });
  assert.equal(depolamaKullanilabilir(d), true);
  assert.equal(depolamaKullanilabilir(null), false);
});

test('ayarlar ve biten konular kaydedilip okunur', () => {
  const d = sahteDepo();
  ayarlariKaydet({ sinavId: 'tyt', gunlukSaat: 3 }, d);
  const k = konuAnahtari('turkce', 'Paragraf');
  konuIsaretle('tyt', k, true, d);
  konuIsaretle('tyt', konuAnahtari('fizik', 'Optik'), true, d);
  konuIsaretle('tyt', konuAnahtari('fizik', 'Optik'), false, d);
  assert.deepEqual([...bitenKonular('tyt', d)], [k]);
  assert.equal(veriOku(d).ayarlar.gunlukSaat, 3);
});

test('bozuk kayıt siteyi çökertmez', () => {
  const d = sahteDepo();
  d.setItem(ANAHTAR, '{bozuk json');
  assert.deepEqual(veriOku(d).bitenKonular, {});
});

test('yedek indirip başka cihaza yükleme', () => {
  const a = sahteDepo();
  konuIsaretle('tyt', konuAnahtari('kimya', 'Karışımlar'), true, a);
  const metin = yedekMetni(a);
  const b = sahteDepo();
  yedektenYukle(metin, b);
  assert.ok(bitenKonular('tyt', b).has(konuAnahtari('kimya', 'Karışımlar')));
});

test('uygunsuz yedek dosyası anlaşılır hata verir', () => {
  const d = sahteDepo();
  assert.throws(() => yedektenYukle('merhaba', d), /okunamadı/);
  assert.throws(() => yedektenYukle('{"a":1}', d), /yedeği değil/);
  assert.throws(() => yedektenYukle('{"surum":99,"bitenKonular":{}}', d), /daha yeni/);
});
