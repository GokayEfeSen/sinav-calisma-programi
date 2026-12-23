// Ana ekran geri sayım widget'ının verisi. Telefonda kayıtlı programdan hesaplanır; dışarı hiçbir şey gönderilmez.
import { KISA_AD, SINAVLAR, bugunMetni, kalanGun, tarihYazi, veriOku } from '@/ortak';

export type WidgetVerisi = {
  sinav: string; // kısa ad, ör. "YKS SAY"
  tarih: string; // ör. "19 Haziran 2027"
  gun: number; // bugünden sınava kalan gün
  sinavTarihi: string; // 'YYYY-AA-GG'
};

/** Kayıtlı program yoksa null. */
export function widgetVerisi(bugun = bugunMetni()): WidgetVerisi | null {
  const a = veriOku().ayarlar;
  if (!a || !(a.sinavId in SINAVLAR)) return null;
  const gun = kalanGun(bugun, a.sinavTarihi);
  if (Number.isNaN(gun)) return null;
  return { sinav: KISA_AD[a.sinavId] ?? SINAVLAR[a.sinavId].ad, tarih: tarihYazi(a.sinavTarihi), gun, sinavTarihi: a.sinavTarihi };
}

function tarihMetni(t: Date) {
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}

/** Önümüzdeki günlerin gece yarısında gösterilecek değerler (iOS zaman çizelgesi için). */
export function gunlukDegerler(gunSayisi = 60): { an: Date; gun: number }[] {
  const ilk = widgetVerisi();
  if (!ilk) return [];
  const simdi = new Date();
  const liste: { an: Date; gun: number }[] = [];
  for (let i = 0; i < gunSayisi; i++) {
    const an = i === 0 ? simdi : new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i, 0, 0, 1);
    const gun = kalanGun(tarihMetni(an), ilk.sinavTarihi);
    liste.push({ an, gun });
    if (gun < 0) break; // sınav geçtikten sonrası gerekmez
  }
  return liste;
}

/** Widget'ta görünecek kısa yazı. */
export function gunYazisi(gun: number) {
  if (gun > 0) return 'gün kaldı';
  if (gun === 0) return 'Sınav bugün!';
  return 'Sınav geçti';
}
