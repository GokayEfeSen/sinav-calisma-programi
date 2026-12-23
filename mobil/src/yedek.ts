// Yedek alma ve geri yükleme. Yedek, web sitesindeki "Yedeği indir" ile AYNI biçimde bir .json dosyasıdır;
// yani sitede alınan yedek uygulamaya, uygulamada alınan yedek siteye yüklenebilir.
// Uygulamaya özel veriler (denemeler, kayıtlı programlar, günlük görevler/seri, odak süreleri) da dosyaya "uygulama" alanı olarak eklenir.
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

import { bugunMetni, yedekMetni, yedektenYukle } from '@/ortak';
import { uygulamaVerisiGuncelle, uygulamaVerisiOku } from '@/uygulamaVerisi';

function tamYedekMetni() {
  const { denemeler, programlar, gunler, odaklar, tekrarlar } = uygulamaVerisiOku();
  return JSON.stringify({ ...JSON.parse(yedekMetni()), uygulama: { denemeler, programlar, gunler, odaklar, tekrarlar } }, null, 2);
}

/** Yedek dosyasını oluşturur ve telefonun paylaşma ekranını açar (Dosyalar'a kaydet, e-posta vb.). */
export async function yedegiPaylas() {
  const metin = tamYedekMetni();
  if (!(await Sharing.isAvailableAsync())) {
    await Share.share({ message: metin });
    return;
  }
  const dosya = new File(Paths.cache, `calisma-programi-yedek-${bugunMetni()}.json`);
  if (dosya.exists) dosya.delete();
  dosya.create();
  await dosya.write(metin);
  await Sharing.shareAsync(dosya.uri, { mimeType: 'application/json', dialogTitle: 'Yedeği kaydet' });
}

/** Kullanıcıya dosya seçtirir ve içeriğini döndürür. Vazgeçilirse null. */
export async function yedekDosyasiSec(): Promise<string | null> {
  const secim = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (secim.canceled) return null;
  return await secim.result.text();
}

/** Yedek metnini kaydeder. Dosya uygun değilse Türkçe mesajlı hata fırlatır (depolama.js). */
export function yedegiYukle(metin: string) {
  yedektenYukle(metin);
  try {
    const u = JSON.parse(metin)?.uygulama;
    if (u && typeof u === 'object') {
      uygulamaVerisiGuncelle((v) => {
        if (Array.isArray(u.denemeler)) v.denemeler = u.denemeler;
        if (Array.isArray(u.programlar)) v.programlar = u.programlar;
        if (u.gunler && typeof u.gunler === 'object' && !Array.isArray(u.gunler)) v.gunler = u.gunler;
        if (Array.isArray(u.odaklar)) v.odaklar = u.odaklar;
        if (u.tekrarlar && typeof u.tekrarlar === 'object' && !Array.isArray(u.tekrarlar)) v.tekrarlar = u.tekrarlar;
      });
    }
  } catch {
    // "uygulama" alanı yoksa (web yedeği) sorun değil
  }
}
