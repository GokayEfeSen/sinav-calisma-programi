// Web sitesiyle ortak kod. Bu dosyalar ../src/js altında durur; uygulama onları DEĞİŞTİRMEDEN kullanır.
// - sinavlar.js   : sınav tarihleri, dersler, konular (tek kaynak)
// - planlayici.js : haftalık programı hesaplayan saf fonksiyonlar
// - depolama.js   : kayıt (telefonda localStorage benzeri bir depoya yazar, bkz. app/_layout.tsx)
// - ortak.js      : tarih ve süre yazım yardımcıları
import { SINAVLAR as _SINAVLAR } from '@ortak/sinavlar.js';
export { SON_GUNCELLEME } from '@ortak/sinavlar.js';
import { programOlustur as _programOlustur } from '@ortak/planlayici.js';
export { kalanGun } from '@ortak/planlayici.js';
import { veriOku as _veriOku } from '@ortak/depolama.js';
export {
  ayarlariKaydet,
  konuIsaretle,
  bitenKonular,
  konuAnahtari,
  yedekMetni,
  yedektenYukle,
} from '@ortak/depolama.js';
export { bugunMetni, tarihYazi, sureYazi } from '@ortak/ortak.js';

// sinavlar.js düz JavaScript; sınavın biçimini TypeScript'e burada anlatıyoruz.
export type Ders = { id: string; ad: string; soruSayisi: number; konular: string[] };
export type Sinav = {
  id: string;
  ad: string;
  tarih: string;
  aytTarih?: string; // YKS alanlarında AYT/YDT günü (program TYT gününe göre yapılır)
  tarihYili: number;
  tarihKaynak: string;
  tarihDogrulandi: boolean;
  sureDakika: number;
  yanlisGoturu: number;
  soruSayilariDogrulandi: boolean;
  konularTaslak: boolean;
  dersler: Ders[];
};
export const SINAVLAR = _SINAVLAR as Record<string, Sinav>;

export type Zorluk = 'iyi' | 'orta' | 'zayif';

export type Ayarlar = {
  sinavId: string;
  sinavTarihi: string;
  gunlukSaat: number;
  haftalikGun: number;
  zorluklar: Record<string, Zorluk>;
};

export const ZORLUK_SECENEKLERI: [Zorluk, string][] = [
  ['iyi', 'İyiyim'],
  ['orta', 'Orta'],
  ['zayif', 'Zayıfım'],
];

export const WEB_SITESI = 'https://gokayefesen.github.io/sinav-calisma-programi/';

/** Destek ve iletişim adresi (site, uygulama ve mağaza sayfalarında aynı). */
export const ILETISIM_EPOSTA = 'iletisim@programdefteri.com.tr';

// planlayici.js düz JavaScript olduğu için sonucun biçimini burada TypeScript'e anlatıyoruz.
export type Oturum = { dersId: string; ders: string; konu: string; dakika: number; tur: 'konu' | 'tekrar' | 'deneme' };
export type Gun = {
  tarih: string;
  gunAdi: string;
  dinlenme: boolean;
  tekrarDonemi: boolean;
  oturumlar: Oturum[];
  toplamDakika: number;
};
export type Hafta = { no: number; baslangic: string; gunler: Gun[] };
export type Plan =
  | { durum: 'hata'; hata: string; mesaj: string }
  | {
      durum: 'tamam';
      haftalar: Hafta[];
      ozet: {
        kalanGun: number;
        calismaGunu: number;
        tekrarGunu: number;
        gunlukDakika: number;
        konuDakika: number;
        tekrarDakika: number;
        dersDakikalari: Record<string, number>;
        yetismeyenKonular: { dersId: string; ders: string; konu: string }[];
      };
    };

export function programOlustur(girdi: Parameters<typeof _programOlustur>[0]): Plan {
  return _programOlustur(girdi) as Plan;
}

export function veriOku(): { ayarlar: Ayarlar | null; bitenKonular: Record<string, string[]> } {
  return _veriOku();
}

export const SINAV_LISTESI = Object.values(SINAVLAR) as Sinav[];
export const KISA_AD: Record<string, string> = {
  tyt: 'TYT',
  'yks-say': 'YKS SAY',
  'yks-ea': 'YKS EA',
  'yks-soz': 'YKS SÖZ',
  'yks-dil': 'YKS DİL',
  kpss: 'KPSS',
  lgs: 'LGS',
};

/** id'ye göre sınav; bilinmeyen id için ilk sınav. */
export function sinavBul(id: string | undefined | null): Sinav {
  return (id && (SINAVLAR as Record<string, Sinav>)[id]) || SINAV_LISTESI[0];
}

/** Programda seçili sınav (yoksa ilk sınav). */
export function seciliSinav(): Sinav {
  return sinavBul(veriOku().ayarlar?.sinavId);
}
