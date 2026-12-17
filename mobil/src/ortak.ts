// Web sitesiyle ortak kod. Bu dosyalar ../src/js altında durur; uygulama onları DEĞİŞTİRMEDEN kullanır.
// - sinavlar.js   : sınav tarihleri, dersler, konular (tek kaynak)
// - planlayici.js : haftalık programı hesaplayan saf fonksiyonlar
// - depolama.js   : kayıt (telefonda localStorage benzeri bir depoya yazar, bkz. app/_layout.tsx)
// - ortak.js      : tarih ve süre yazım yardımcıları
export { SINAVLAR, SON_GUNCELLEME } from '@ortak/sinavlar.js';
import { programOlustur as _programOlustur } from '@ortak/planlayici.js';
export { kalanGun } from '@ortak/planlayici.js';
import { veriOku as _veriOku } from '@ortak/depolama.js';
export {
  ayarlariKaydet,
  konuIsaretle,
  bitenKonular,
  konuAnahtari,
  yedekMetni,
} from '@ortak/depolama.js';
export { bugunMetni, tarihYazi, sureYazi } from '@ortak/ortak.js';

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
