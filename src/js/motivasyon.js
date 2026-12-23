// Motivasyon: çalışma serisi (streak) ve rozetler.
// Saf fonksiyonlar: DOM'a ve kayda dokunmaz, sadece girdi → çıktı. Hem uygulama hem site kullanabilir.

const GUN_MS = 24 * 60 * 60 * 1000;

function gunNo(metin) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(metin || '');
  if (!m) return NaN;
  return Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / GUN_MS);
}

/**
 * Çalışma serisini hesaplar.
 * Bir gün "aktif" sayılır: o gün en az bir görev bitirildiyse ya da bir odak oturumu tamamlandıysa.
 * Dinlenme günleri seriyi bozmasın diye art arda en fazla `izinliBosluk` boş gün affedilir
 * (boş günler seriye eklenmez, sadece seriyi koparmaz). Bugün henüz bitmediği için bugün boşsa seri kopmaz.
 * @param {string[]} aktifGunler 'YYYY-MM-DD' listesi (sırasız, tekrar olabilir)
 * @param {string} bugun 'YYYY-MM-DD'
 * @param {number} izinliBosluk art arda affedilen boş gün (ör. haftada 6 gün çalışan için 1)
 * @returns {{ simdiki: number, enUzun: number, bugunAktif: boolean }}
 */
export function seriHesapla(aktifGunler, bugun, izinliBosluk = 1) {
  const bosluk = Math.max(0, Math.floor(izinliBosluk) || 0);
  const bugunNo = gunNo(bugun);
  const gunler = [...new Set((aktifGunler || []).map(gunNo))]
    .filter((g) => !Number.isNaN(g) && g <= bugunNo)
    .sort((a, b) => a - b);
  if (gunler.length === 0) return { simdiki: 0, enUzun: 0, bugunAktif: false };

  let enUzun = 1;
  let uzunluk = 1;
  for (let i = 1; i < gunler.length; i++) {
    const arada = gunler[i] - gunler[i - 1] - 1; // aradaki boş gün sayısı
    uzunluk = arada <= bosluk ? uzunluk + 1 : 1;
    enUzun = Math.max(enUzun, uzunluk);
  }
  const son = gunler[gunler.length - 1];
  const bugunAktif = son === bugunNo;
  // Son aktif günden bugüne kadarki boş günler (bugün hariç, çünkü bugün daha bitmedi).
  const bekleyen = bugunNo - son - 1;
  const simdiki = bugunAktif || bekleyen <= bosluk ? uzunluk : 0;
  return { simdiki, enUzun, bugunAktif };
}

/** Rozetler: sırayla gösterilir. `kosul` istatistik nesnesine bakar. */
export const ROZETLER = [
  { id: 'ilk-adim', ad: 'İlk adım', aciklama: 'İlk görevini bitir', simge: '🌱', kosul: (i) => i.aktifGun >= 1 },
  { id: 'seri-3', ad: '3 günlük seri', aciklama: '3 gün art arda çalış', simge: '🔥', kosul: (i) => i.enUzunSeri >= 3 },
  { id: 'seri-7', ad: 'Bir hafta', aciklama: '7 günlük seri yap', simge: '📅', kosul: (i) => i.enUzunSeri >= 7 },
  { id: 'seri-30', ad: 'Bir ay', aciklama: '30 günlük seri yap', simge: '🏆', kosul: (i) => i.enUzunSeri >= 30 },
  { id: 'konu-10', ad: '10 konu', aciklama: '10 konuyu bitir', simge: '📘', kosul: (i) => i.bitenKonu >= 10 },
  { id: 'konu-50', ad: '50 konu', aciklama: '50 konuyu bitir', simge: '📚', kosul: (i) => i.bitenKonu >= 50 },
  { id: 'konu-100', ad: '100 konu', aciklama: '100 konuyu bitir', simge: '🎓', kosul: (i) => i.bitenKonu >= 100 },
  { id: 'odak-1', ad: 'İlk odak', aciklama: 'Bir odak oturumunu tamamla', simge: '⏱️', kosul: (i) => i.odakOturum >= 1 },
  { id: 'odak-10s', ad: '10 saat odak', aciklama: 'Toplam 10 saat odaklan', simge: '🧠', kosul: (i) => i.odakDakika >= 600 },
  { id: 'odak-50s', ad: '50 saat odak', aciklama: 'Toplam 50 saat odaklan', simge: '💎', kosul: (i) => i.odakDakika >= 3000 },
];

/**
 * Hangi rozetlerin kazanıldığını söyler.
 * @param {{ aktifGun?: number, enUzunSeri?: number, bitenKonu?: number, odakOturum?: number, odakDakika?: number }} ist
 */
export function rozetDurumu(ist) {
  const i = { aktifGun: 0, enUzunSeri: 0, bitenKonu: 0, odakOturum: 0, odakDakika: 0, ...(ist || {}) };
  return ROZETLER.map(({ kosul, ...r }) => ({ ...r, kazanildi: Boolean(kosul(i)) }));
}

/** Haftada `haftalikGun` gün çalışan biri için art arda affedilecek boş gün sayısı. */
export function izinliBoslukHesapla(haftalikGun) {
  const g = Number.isInteger(haftalikGun) ? haftalikGun : 7;
  return Math.max(1, Math.min(6, 7 - g)); // en az 1: bir günlük ara herkese tanınır
}

// ---------------------------------------------------------------- Konu tekrarı
// Bitirilen bir konu, aralıklı tekrar mantığıyla 1, 7 ve 30 gün sonra tekrar edilir.
// Her aralık, bir önceki tekrarın (ya da konunun bitirildiği günün) üstüne eklenir.
export const TEKRAR_ARALIKLARI = [1, 7, 30];

function tarihYaz(no) {
  const t = new Date(no * GUN_MS);
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Bir konunun bir sonraki tekrar günü. Bütün tekrarlar bittiyse null.
 * @param {{ sonTarih: string, yapilan: number }} kayit sonTarih: bitirildiği ya da son tekrar edildiği gün
 */
export function sonrakiTekrar(kayit) {
  const aralik = TEKRAR_ARALIKLARI[kayit?.yapilan ?? 0];
  const son = gunNo(kayit?.sonTarih);
  if (aralik === undefined || Number.isNaN(son)) return null;
  return tarihYaz(son + aralik);
}

/**
 * Bugün (ya da daha önce) zamanı gelmiş tekrarlar; en çok geciken başta.
 * @param {Array<{ sonTarih: string, yapilan: number }>} kayitlar
 * @param {string} bugun 'YYYY-MM-DD'
 * @returns {Array<object>} her kayda `tarih` (tekrar günü) ve `gecikme` (gün) eklenir
 */
export function zamaniGelenTekrarlar(kayitlar, bugun) {
  const b = gunNo(bugun);
  return (kayitlar || [])
    .map((k) => ({ ...k, tarih: sonrakiTekrar(k) }))
    .filter((k) => k.tarih && gunNo(k.tarih) <= b)
    .map((k) => ({ ...k, gecikme: b - gunNo(k.tarih) }))
    .sort((x, y) => y.gecikme - x.gecikme);
}

// ---------------------------------------------------------------- Netlere göre zorluk önerisi
// Son denemelerdeki başarı oranı (net / soru sayısı) ile her ders için "iyi / orta / zayıf" önerir.
export const ONERI_ESIKLERI = { zayif: 0.4, iyi: 0.7 }; // oran < 0.4 zayıf, ≥ 0.7 iyi, arası orta
export const ONERI_DENEME_SAYISI = 3; // son kaç deneme dikkate alınır
export const ONERI_EN_AZ_DENEME = 2; // bundan az denemesi olan derse öneri yapılmaz

/**
 * @param {Array<{ id: string, soruSayisi: number }>} dersler sınavın dersleri
 * @param {Array<Record<string, number>>} denemeNetleri eskiden yeniye; her biri { dersId: net }
 * @returns {Record<string, { zorluk: 'iyi'|'orta'|'zayif', oran: number, denemeSayisi: number }>}
 */
export function zorlukOnerisi(dersler, denemeNetleri) {
  const son = (denemeNetleri || []).slice(-ONERI_DENEME_SAYISI);
  const sonuc = {};
  for (const d of dersler || []) {
    const netler = son.map((x) => x[d.id]).filter((n) => typeof n === 'number' && !Number.isNaN(n));
    if (netler.length < ONERI_EN_AZ_DENEME || !(d.soruSayisi > 0)) continue;
    const oran = netler.reduce((t, n) => t + n, 0) / netler.length / d.soruSayisi;
    const zorluk = oran < ONERI_ESIKLERI.zayif ? 'zayif' : oran >= ONERI_ESIKLERI.iyi ? 'iyi' : 'orta';
    sonuc[d.id] = { zorluk, oran: Math.round(oran * 100) / 100, denemeSayisi: netler.length };
  }
  return sonuc;
}
