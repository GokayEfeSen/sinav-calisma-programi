// Sayfaların ortak kullandığı küçük yardımcılar (tarih, süre biçimi, geri sayım).
import { kalanGun } from './planlayici.js';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** Bugünün tarihi, kullanıcının kendi saatine göre 'YYYY-MM-DD'. */
export function bugunMetni(simdi = new Date()) {
  const y = simdi.getFullYear();
  const a = String(simdi.getMonth() + 1).padStart(2, '0');
  const g = String(simdi.getDate()).padStart(2, '0');
  return `${y}-${a}-${g}`;
}

/** '2027-06-19' → '19 Haziran 2027' (yil=false ise '19 Haziran'). */
export function tarihYazi(metin, yil = true) {
  const [y, a, g] = metin.split('-').map(Number);
  return `${g} ${AYLAR[a - 1]}${yil ? ` ${y}` : ''}`;
}

/** 95 → '1 sa 35 dk', 40 → '40 dk', 120 → '2 sa'. */
export function sureYazi(dakika) {
  const sa = Math.floor(dakika / 60);
  const dk = dakika % 60;
  if (sa && dk) return `${sa} sa ${dk} dk`;
  if (sa) return `${sa} sa`;
  return `${dk} dk`;
}

/** Geri sayım kutusunu (gün / hafta / çalışma saati) verilen kapsayıcıya çizer. */
export function geriSayimCiz(kap, sinavTarihi, kalanCalismaDakika = null) {
  const gun = kalanGun(bugunMetni(), sinavTarihi);
  kap.replaceChildren();
  if (Number.isNaN(gun)) return;
  if (gun <= 0) {
    const p = document.createElement('p');
    p.textContent = gun === 0 ? 'Sınav bugün. Başarılar!' : 'Bu sınavın tarihi geçti.';
    kap.append(p);
    return;
  }
  const sayac = document.createElement('div');
  sayac.className = 'sayac';
  const kutular = [
    [gun, 'gün kaldı'],
    [Math.floor(gun / 7), 'hafta'],
  ];
  if (kalanCalismaDakika !== null) kutular.push([Math.round(kalanCalismaDakika / 60), 'saat çalışma']);
  for (const [sayi, yazi] of kutular) {
    const d = document.createElement('div');
    const s = document.createElement('strong');
    s.textContent = String(sayi);
    const sp = document.createElement('span');
    sp.textContent = yazi;
    d.append(s, sp);
    sayac.append(d);
  }
  if (kutular.length === 2) sayac.style.gridTemplateColumns = 'repeat(2, 1fr)';
  kap.append(sayac);
}

/** Kısa yardımcı: etiket ve metinle eleman oluşturur. */
export function el(etiket, ozellikler = {}, ...cocuklar) {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellikler)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v);
  }
  e.append(...cocuklar.filter((c) => c !== null && c !== undefined));
  return e;
}
