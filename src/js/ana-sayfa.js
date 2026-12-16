// Ana sayfa: kullanıcının seçtiği (yoksa ilk) sınava geri sayım gösterir.
import { SINAVLAR, SON_GUNCELLEME } from './sinavlar.js';
import { veriOku } from './depolama.js';
import { geriSayimCiz, tarihYazi } from './ortak.js';

document.getElementById('son-guncelleme').textContent = SON_GUNCELLEME;

const ayarlar = veriOku().ayarlar;
const sinav = (ayarlar && SINAVLAR[ayarlar.sinavId]) || Object.values(SINAVLAR)[0];
const tarih = (ayarlar && ayarlar.sinavTarihi) || sinav.tarih;

document.getElementById('sayac-baslik').textContent = `${sinav.ad}: ${tarihYazi(tarih)}`;
geriSayimCiz(document.getElementById('geri-sayim'), tarih);
document.getElementById('sayac-notu').textContent = sinav.tarihDogrulandi && tarih === sinav.tarih
  ? `Kaynak: ${sinav.tarihKaynak}`
  : 'Tarih henüz açıklanmadı ya da sen değiştirdin; tahmini olabilir.';
