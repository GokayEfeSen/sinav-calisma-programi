// Bugün ekranı, seri ve rozetler için kayıt yardımcıları. Hesaplar ortak motivasyon.js'de (saf fonksiyonlar).
import { izinliBoslukHesapla, rozetDurumu, seriHesapla } from '@ortak/motivasyon.js';

import { bugunMetni, veriOku, type Oturum } from '@/ortak';
import { uygulamaVerisiGuncelle, uygulamaVerisiOku, type GunKaydi, type UygulamaVerisi } from '@/uygulamaVerisi';

export type Rozet = { id: string; ad: string; aciklama: string; simge: string; kazanildi: boolean };
export type Seri = { simdiki: number; enUzun: number; bugunAktif: boolean };

/** Günün bir görevine (planlayıcının oturumu) sabit bir anahtar. */
export function gorevAnahtari(o: Oturum, sira: number) {
  return `${sira}::${o.dersId}::${o.konu}::${o.tur}`;
}

function bosGun(): GunKaydi {
  return { biten: [], odakDakika: 0, odakOturum: 0 };
}

export function gunKaydi(tarih = bugunMetni(), v: UygulamaVerisi = uygulamaVerisiOku()): GunKaydi {
  return { ...bosGun(), ...(v.gunler[tarih] ?? {}) };
}

export function gorevIsaretle(anahtar: string, bitti: boolean, tarih = bugunMetni()) {
  uygulamaVerisiGuncelle((v) => {
    const g = gunKaydi(tarih, v);
    const kume = new Set(g.biten);
    if (bitti) kume.add(anahtar);
    else kume.delete(anahtar);
    v.gunler[tarih] = { ...g, biten: [...kume] };
  });
}

/** Odak süresini kaydeder. `tamOturum` true ise (süre dolduysa) oturum sayısı da artar. */
export function odakKaydet(dakika: number, ders: { dersId: string; ders: string }, tamOturum: boolean, tarih = bugunMetni()) {
  if (!(dakika > 0)) return;
  uygulamaVerisiGuncelle((v) => {
    const g = gunKaydi(tarih, v);
    v.gunler[tarih] = { ...g, odakDakika: g.odakDakika + dakika, odakOturum: g.odakOturum + (tamOturum ? 1 : 0) };
    v.odaklar.push({ tarih, dersId: ders.dersId, ders: ders.ders, dakika });
    // Kayıt büyümesin: son 1000 odak oturumu yeter (istatistik için).
    if (v.odaklar.length > 1000) v.odaklar = v.odaklar.slice(-1000);
  });
}

function aktifMi(g: GunKaydi | undefined) {
  return Boolean(g && ((g.biten?.length ?? 0) > 0 || (g.odakDakika ?? 0) > 0));
}

export function seriBilgisi(v: UygulamaVerisi = uygulamaVerisiOku()): Seri {
  const aktifGunler = Object.entries(v.gunler).filter(([, g]) => aktifMi(g)).map(([t]) => t);
  const haftalikGun = veriOku().ayarlar?.haftalikGun ?? 7;
  return seriHesapla(aktifGunler, bugunMetni(), izinliBoslukHesapla(haftalikGun));
}

export function rozetler(v: UygulamaVerisi = uygulamaVerisiOku()): Rozet[] {
  const seri = seriBilgisi(v);
  const biten = veriOku().bitenKonular;
  const gunler = Object.values(v.gunler);
  return rozetDurumu({
    aktifGun: gunler.filter(aktifMi).length,
    enUzunSeri: seri.enUzun,
    bitenKonu: Object.values(biten).reduce((t, liste) => t + liste.length, 0),
    odakOturum: gunler.reduce((t, g) => t + (g.odakOturum ?? 0), 0),
    odakDakika: gunler.reduce((t, g) => t + (g.odakDakika ?? 0), 0),
  }) as Rozet[];
}
