// Odak (Pomodoro) sayacının durumu. Durum kayda yazılır; böylece ekrandan çıkılsa ya da uygulama
// kapatılsa bile süre doğru hesaplanır (bitiş anı saklanır, saniye saniye sayılmaz).
// Süre dolduğunda telefona yerel bildirim gelir (sunucu yok).
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { odakKaydet } from '@/gunluk';
import { bildirimIzniAl } from '@/hatirlatma';

const ANAHTAR = 'sinav-calisma-programi-odak';
const BILDIRIM = 'odak-sayaci';
const KANAL = 'odak';

export type OdakEvresi = 'hazir' | 'calisma' | 'mola';

export type OdakDurumu = {
  evre: OdakEvresi;
  bitis: number | null; // çalışıyorsa bitiş anı (ms)
  kalanMs: number | null; // duraklatıldıysa kalan süre
  calismaDk: number;
  molaDk: number;
  dersId: string;
  ders: string;
  konu: string;
  sonMesaj: string | null; // ör. "Oturum tamamlandı, 25 dakika kaydedildi"
  sonKayit?: number | null; // kaydedilen son oturumun bitiş anı (aynı oturum iki kez kaydedilmesin)
};

export function bosDurum(calismaDk = 25, molaDk = 5): OdakDurumu {
  return {
    evre: 'hazir', bitis: null, kalanMs: null, calismaDk, molaDk,
    dersId: 'serbest', ders: 'Serbest çalışma', konu: '', sonMesaj: null,
  };
}

export function durumOku(): OdakDurumu | null {
  try {
    const m = globalThis.localStorage?.getItem(ANAHTAR);
    return m ? (JSON.parse(m) as OdakDurumu) : null;
  } catch {
    return null;
  }
}

export function durumYaz(d: OdakDurumu) {
  try {
    globalThis.localStorage?.setItem(ANAHTAR, JSON.stringify(d));
  } catch {
    // yazılamazsa sayaç yine çalışır, sadece kapatınca unutulur
  }
}

/** Kalan süre (ms). Duraklatıldıysa sabit, çalışıyorsa bitişe göre. */
export function kalanSure(d: OdakDurumu, simdi = Date.now()) {
  if (d.kalanMs !== null) return d.kalanMs;
  if (d.bitis === null) return d.evre === 'mola' ? d.molaDk * 60000 : d.calismaDk * 60000;
  return Math.max(0, d.bitis - simdi);
}

/**
 * Süresi dolan evreyi sonuçlandırır: çalışma bittiyse süreyi kaydeder ve molayı başlatır,
 * mola bittiyse sayacı "hazır"a döndürür. Değişiklik olduysa yeni durumu döndürür.
 */
export function suresiDolaniIsle(d: OdakDurumu, simdi = Date.now()): OdakDurumu {
  if (d.bitis === null || d.kalanMs !== null || d.bitis > simdi) return d;
  if (d.evre === 'calisma') {
    // Aynı oturum iki kez kaydedilmesin (ekran ve Bugün sekmesi aynı anda bakabilir).
    if (durumOku()?.sonKayit !== d.bitis) {
      odakKaydet(d.calismaDk, d, true);
      durumYaz({ ...d, sonKayit: d.bitis });
    }
    const bitis = d.bitis;
    d = { ...d, sonKayit: bitis };
    const molaBitis = bitis + d.molaDk * 60000;
    if (molaBitis > simdi) {
      bildirimKur('Mola bitti ⏰', 'Hazırsan yeni bir odak oturumuna başlayabilirsin.', molaBitis);
      return { ...d, evre: 'mola', bitis: molaBitis, sonMesaj: `Harika! ${d.calismaDk} dakika kaydedildi. Şimdi ${d.molaDk} dakika mola.` };
    }
    return { ...d, evre: 'hazir', bitis: null, sonMesaj: `Harika! ${d.calismaDk} dakika kaydedildi.` };
  }
  return { ...d, evre: 'hazir', bitis: null, sonMesaj: 'Mola bitti. Hazırsan yeni bir oturuma başla.' };
}

/** Kayıttaki sayacı sonuçlandırır (ör. Bugün ekranı açılınca). */
export function kayitliSayaciIsle() {
  const d = durumOku();
  if (!d) return;
  const yeni = suresiDolaniIsle(d);
  if (yeni !== d) durumYaz(yeni);
}

async function bildirimKur(baslik: string, govde: string, an: number) {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(BILDIRIM).catch(() => {});
    const saniye = Math.max(1, Math.round((an - Date.now()) / 1000));
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(KANAL, {
        name: 'Odak sayacı',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    await Notifications.scheduleNotificationAsync({
      identifier: BILDIRIM,
      content: { title: baslik, body: govde, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: saniye, channelId: KANAL },
    });
  } catch {
    // bildirim kurulamazsa sayaç ekranda yine çalışır
  }
}

export function bildirimIptal() {
  if (Platform.OS === 'web') return;
  Notifications.cancelScheduledNotificationAsync(BILDIRIM).catch(() => {});
}

/** Çalışma evresini başlatır (izin istenir; verilmezse bildirim olmadan devam eder). */
export async function calismayiBaslat(d: OdakDurumu): Promise<OdakDurumu> {
  const bitis = Date.now() + d.calismaDk * 60000;
  const yeni: OdakDurumu = { ...d, evre: 'calisma', bitis, kalanMs: null, sonMesaj: null };
  durumYaz(yeni);
  if (await bildirimIzniAl()) {
    bildirimKur('Odak oturumu bitti 🎉', `${d.calismaDk} dakika çalıştın. Şimdi ${d.molaDk} dakika mola.`, bitis);
  }
  return yeni;
}

export function duraklat(d: OdakDurumu): OdakDurumu {
  bildirimIptal();
  return { ...d, kalanMs: kalanSure(d), bitis: null };
}

export function devamEt(d: OdakDurumu): OdakDurumu {
  const bitis = Date.now() + (d.kalanMs ?? 0);
  if (d.evre === 'calisma') bildirimKur('Odak oturumu bitti 🎉', `Şimdi ${d.molaDk} dakika mola.`, bitis);
  else bildirimKur('Mola bitti ⏰', 'Hazırsan yeni bir odak oturumuna başlayabilirsin.', bitis);
  return { ...d, bitis, kalanMs: null };
}

/** Çalışmayı erken bitirir: geçen tam dakikalar kaydedilir (oturum sayısına eklenmez). */
export function erkenBitir(d: OdakDurumu): OdakDurumu {
  bildirimIptal();
  if (d.evre === 'calisma') {
    const gecenDk = Math.floor((d.calismaDk * 60000 - kalanSure(d)) / 60000);
    odakKaydet(gecenDk, d, false);
    return {
      ...d, evre: 'hazir', bitis: null, kalanMs: null,
      sonMesaj: gecenDk > 0 ? `${gecenDk} dakika kaydedildi.` : 'Oturum bitirildi (1 dakikadan kısa olduğu için kaydedilmedi).',
    };
  }
  return { ...d, evre: 'hazir', bitis: null, kalanMs: null, sonMesaj: null };
}
