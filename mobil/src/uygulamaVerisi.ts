// SADECE uygulamaya ait veriler (premium durumu, denemeler, kayıtlı programlar, hatırlatma).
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

export type UygulamaVerisi = {
  surum: 1;
  premiumOnbellek: boolean; // son bilinen satın alma durumu (mağazaya ulaşılamazsa kullanılır)
  denemeler: DenemeSonucu[];
  programlar: KayitliProgram[];
  hatirlatma: Hatirlatma;
};

function bos(): UygulamaVerisi {
  return {
    surum: 1,
    premiumOnbellek: false,
    denemeler: [],
    programlar: [],
    hatirlatma: { acik: false, saat: 19, dakika: 0 },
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
