// PREMIUM: Deneme netlerine göre ders zorluğu önerisi. Hesap ortak motivasyon.js'de (saf fonksiyon).
import { zorlukOnerisi } from '@ortak/motivasyon.js';

import type { Ayarlar, Sinav, Zorluk } from '@/ortak';
import { net, uygulamaVerisiOku } from '@/uygulamaVerisi';

export type DersOnerisi = { zorluk: Zorluk; oran: number; denemeSayisi: number };

/** Bu sınavın son denemelerine göre öneriler (en az 2 denemesi olan dersler için). */
export function netOnerisi(sinav: Sinav): Record<string, DersOnerisi> {
  const goturu = sinav.yanlisGoturu ?? 4;
  const netler = uygulamaVerisiOku()
    .denemeler.filter((d) => d.sinavId === sinav.id)
    .sort((a, b) => a.tarih.localeCompare(b.tarih))
    .map((d) =>
      Object.fromEntries(Object.entries(d.dersler).map(([id, x]) => [id, net(x.dogru, x.yanlis, goturu)])),
    );
  return zorlukOnerisi(sinav.dersler, netler) as Record<string, DersOnerisi>;
}

/** Öneriden farklı olan dersler (ayarlarda seçilmeyen ders "orta" sayılır). */
export function farkliOneriler(sinav: Sinav, ayarlar: Pick<Ayarlar, 'zorluklar'>, oneri = netOnerisi(sinav)) {
  return sinav.dersler
    .filter((d) => oneri[d.id] && oneri[d.id].zorluk !== (ayarlar.zorluklar[d.id] ?? 'orta'))
    .map((d) => ({ ders: d, oneri: oneri[d.id] }));
}

export const ZORLUK_ADI: Record<Zorluk, string> = { iyi: 'iyi', orta: 'orta', zayif: 'zayıf' };
