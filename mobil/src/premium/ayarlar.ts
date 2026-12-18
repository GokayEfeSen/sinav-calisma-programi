// Premium satışının ayarları. Premium, otomatik yenilenen ABONELİK olarak satılır (aylık + yıllık).
//
// Mağaza hesapları açılınca AYNI kimliklerle iki abonelik ürünü oluşturulur:
// - App Store Connect: bir abonelik grubu ("Premium") içinde premium_aylik (1 ay) ve premium_yillik (1 yıl).
// - Play Console: premium_aylik ve premium_yillik adlı iki abonelik, her birinde tek bir "base plan"
//   (aylık: 1 ay otomatik yenilenen, yıllık: 1 yıl otomatik yenilenen).
// Fiyat burada YAZILMAZ: mağazada belirlenir, uygulama mağazadan okuyup gösterir (TL, KDV dahil).
export const ABONELIKLER = [
  { id: 'premium_yillik', ad: 'Yıllık', donem: 'yıl' },
  { id: 'premium_aylik', ad: 'Aylık', donem: 'ay' },
] as const;

export const ABONELIK_IDLERI: string[] = ABONELIKLER.map((a) => a.id);

// Premium sekmesini ve satın almayı açıp kapatan tek anahtar.
// false yapılırsa uygulama tamamen ücretsiz sürüm olarak çalışır (Premium sekmesi görünmez).
export const PREMIUM_SATISI_ACIK = true;

// Android'de "Aboneliği yönet" düğmesi Play Store'daki abonelik sayfasını açmak için paket adını ister.
// app.json'daki android.package ile AYNI olmalı.
export const ANDROID_PAKET_ADI = 'com.gokayefesen.programdefteri';
