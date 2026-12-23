// PREMIUM: Günlük "çalışma vakti" hatırlatması. Bildirim telefonun kendisinde zamanlanır
// (yerel bildirim); hiçbir sunucu veya push servisi kullanılmaz.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { uygulamaVerisiGuncelle, uygulamaVerisiOku } from '@/uygulamaVerisi';

const KANAL = 'hatirlatma';
// Bildirime sabit bir ad veriyoruz ki sadece bu bildirim iptal edilsin (odak sayacının bildirimi kalsın).
const KIMLIK = 'gunluk-hatirlatma';

// Uygulama açıkken gelen bildirim de görünsün.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Bildirim izni ister (verilmişse sormaz). Web'de ve izin verilmezse false. */
export async function bildirimIzniAl(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  let izin = await Notifications.getPermissionsAsync();
  if (!izin.granted) izin = await Notifications.requestPermissionsAsync();
  return izin.granted;
}

/** Hatırlatmayı kurar. İzin verilmezse false döner. */
export async function hatirlatmaKur(saat: number, dakika: number): Promise<boolean> {
  if (!(await bildirimIzniAl())) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(KANAL, {
      name: 'Çalışma hatırlatması',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.cancelScheduledNotificationAsync(KIMLIK).catch(() => {});
  await Notifications.scheduleNotificationAsync({
    identifier: KIMLIK,
    content: { title: 'Çalışma vakti 📚', body: 'Bugünün programına göz at, küçük bir adım bile ilerlemedir.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: saat, minute: dakika, channelId: KANAL },
  });
  uygulamaVerisiGuncelle((v) => {
    v.hatirlatma = { acik: true, saat, dakika };
  });
  return true;
}

export async function hatirlatmaKapat() {
  uygulamaVerisiGuncelle((v) => {
    v.hatirlatma = { ...v.hatirlatma, acik: false };
  });
  if (Platform.OS === 'web') return;
  await Notifications.cancelScheduledNotificationAsync(KIMLIK).catch(() => {});
}

export function hatirlatmaAyari() {
  return uygulamaVerisiOku().hatirlatma;
}
