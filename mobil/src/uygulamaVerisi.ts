// SADECE uygulamaya ait veriler (premium durumu, denemeler, kayıtlı programlar, hatırlatma, tema,
// günlük görevler ve seri, odak oturumları).
// Web sitesiyle ortak olan program ayarları ve biten konular depolama.js'de kalır.
// Hepsi telefonun içinde saklanır; sunucuya gönderilmez (CLAUDE.md Bölüm 6).
import type { Ayarlar } from '@/ortak';

const ANAHTAR = 'sinav-calisma-programi-uygulama';

export type DenemeSonucu = {
  id: string;
  sinavId: string;
  tarih: string; // 'YYYY-MM-DD'
  ad: string; // ör. "3. TYT denemesi"
  dersler: Record<string, { dogru: number; yanlis: number }>;
};

export type KayitliProgram = { id: string; ad: string; ayarlar: Ayarlar };

export type Hatirlatma = { acik: boolean; saat: number; dakika: number };

export type TemaTercihi = 'sistem' | 'acik' | 'koyu';

/** Bir günün kaydı: bitirilen görevler (planlayıcıdaki oturumların anahtarı) ve odak süresi. */
export type GunKaydi = { biten: string[]; odakDakika: number; odakOturum: number };

/** Bitirilen bir konunun aralıklı tekrar kaydı (1, 7, 30 gün; bkz. motivasyon.js). */
export type TekrarKaydi = {
  sinavId: string;
  dersId: string;
  ders: string;
  konu: string;
  sonTarih: string; // bitirildiği ya da son tekrar edildiği gün
  yapilan: number; // kaç tekrar yapıldı (3 olunca biter)
};

/** Tamamlanan bir odak (Pomodoro) oturumu. */
export type OdakKaydi = { tarih: string; dersId: string; ders: string; dakika: number };

export type UygulamaVerisi = {
  surum: 1;
  premiumOnbellek: boolean; // son bilinen satın alma durumu (mağazaya ulaşılamazsa kullanılır)
  denemeler: DenemeSonucu[];
  programlar: KayitliProgram[];
  hatirlatma: Hatirlatma;
  tema: TemaTercihi;
  gunler: Record<string, GunKaydi>; // 'YYYY-MM-DD' → o günün kaydı (seri ve Bugün ekranı)
  odaklar: OdakKaydi[];
  odakAyari: { calisma: number; mola: number };
  tekrarlar: Record<string, TekrarKaydi>; // anahtar: 'sinavId|dersId::konu'
  netOnerisi: boolean; // premium: programda deneme netlerine göre zorluk önerisi gösterilsin mi
};

function bos(): UygulamaVerisi {
  return {
    surum: 1,
    premiumOnbellek: false,
    denemeler: [],
    programlar: [],
    hatirlatma: { acik: false, saat: 19, dakika: 0 },
    tema: 'sistem',
    gunler: {},
    odaklar: [],
    odakAyari: { calisma: 25, mola: 5 },
    tekrarlar: {},
    netOnerisi: true,
  };
}

export function uygulamaVerisiOku(): UygulamaVerisi {
  try {
    const metin = globalThis.localStorage?.getItem(ANAHTAR);
    if (!metin) return bos();
    const ham = JSON.parse(metin);
    const v = bos();
    if (typeof ham.premiumOnbellek === 'boolean') v.premiumOnbellek = ham.premiumOnbellek;
    if (Array.isArray(ham.denemeler)) v.denemeler = ham.denemeler;
    if (Array.isArray(ham.programlar)) v.programlar = ham.programlar;
    if (ham.hatirlatma && typeof ham.hatirlatma.saat === 'number') v.hatirlatma = ham.hatirlatma;
    if (ham.tema === 'acik' || ham.tema === 'koyu' || ham.tema === 'sistem') v.tema = ham.tema;
    if (ham.gunler && typeof ham.gunler === 'object' && !Array.isArray(ham.gunler)) v.gunler = ham.gunler;
    if (Array.isArray(ham.odaklar)) v.odaklar = ham.odaklar;
    if (ham.odakAyari && typeof ham.odakAyari.calisma === 'number') v.odakAyari = ham.odakAyari;
    if (ham.tekrarlar && typeof ham.tekrarlar === 'object' && !Array.isArray(ham.tekrarlar)) v.tekrarlar = ham.tekrarlar;
    if (typeof ham.netOnerisi === 'boolean') v.netOnerisi = ham.netOnerisi;
    return v;
  } catch {
    return bos();
  }
}

export function uygulamaVerisiGuncelle(degistir: (v: UygulamaVerisi) => void): UygulamaVerisi {
  const v = uygulamaVerisiOku();
  degistir(v);
  try {
    globalThis.localStorage?.setItem(ANAHTAR, JSON.stringify(v));
  } catch {
    // kayıt yapılamazsa uygulama çalışmaya devam eder
  }
  return v;
}

export function yeniId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/** Bir deneme için ders neti: doğru - yanlış / yanlisGoturu (sınava göre 4 ya da 3). */
export function net(dogru: number, yanlis: number, yanlisGoturu: number) {
  return Math.round((dogru - yanlis / yanlisGoturu) * 100) / 100;
}
