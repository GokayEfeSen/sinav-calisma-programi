// Premium durumunu tüm uygulamaya dağıtır ve mağaza (App Store / Google Play) ile konuşur.
//
// Nasıl çalışır?
// - Premium aylık / yıllık ABONELİKTİR. Satın alma SADECE mağazanın kendi ödeme ekranıyla yapılır
//   (expo-iap kütüphanesi). Hesap yok, sunucu yok.
// - Uygulama her açıldığında mağazaya "bu kişinin etkin aboneliği var mı?" diye sorar
//   (getActiveSubscriptions). Cevap gelmezse (ör. internet yok) son bilinen durum kullanılır.
// - Abonelik iptali ve yenileme mağazada yönetilir; "Aboneliği yönet" düğmesi oraya götürür.
// - Expo Go'da ve web'de mağaza modülü yoktur; orada satın alma düğmesi yerine bilgi notu görünür.
//   Geliştirme sırasında (__DEV__) premium ekranlarını denemek için "Geliştirici: premium'u aç" düğmesi çıkar.
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { hatirlatmaKapat } from '@/hatirlatma';
import { uygulamaVerisiGuncelle, uygulamaVerisiOku } from '@/uygulamaVerisi';
import { ABONELIK_IDLERI, ANDROID_PAKET_ADI } from './ayarlar';

type Iap = typeof import('expo-iap');

// Mağaza modülünü sadece gerçek uygulama paketinde yükle (Expo Go'da yüklemeye çalışmak çöker).
function iapYukle(): Iap | null {
  if (Platform.OS === 'web') return null;
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return null;
  try {
    return require('expo-iap') as Iap;
  } catch {
    return null;
  }
}

type MagazaDurumu = 'baglaniyor' | 'hazir' | 'yok';

/** Mağazadan okunan abonelik planı. */
export type Plan = { id: string; fiyat: string; offerToken: string | null };

type PremiumBaglami = {
  premium: boolean;
  magaza: MagazaDurumu;
  planlar: Plan[]; // mağazadan okunan planlar ve fiyatları (ör. "₺149,99")
  isleniyor: boolean;
  mesaj: string | null;
  satinAl: (planId: string) => Promise<void>;
  geriYukle: () => Promise<void>;
  aboneligiYonet: () => Promise<void>;
  gelistiriciAc: ((acik: boolean) => void) | null;
};

const Baglam = createContext<PremiumBaglami | null>(null);

export function usePremium() {
  const b = useContext(Baglam);
  if (!b) throw new Error('usePremium, PremiumSaglayici içinde kullanılmalı');
  return b;
}

export function PremiumSaglayici({ children }: { children: ReactNode }) {
  const [iap] = useState(iapYukle);
  const [premium, setPremium] = useState(() => uygulamaVerisiOku().premiumOnbellek);
  const [magaza, setMagaza] = useState<MagazaDurumu>(iap ? 'baglaniyor' : 'yok');
  const [planlar, setPlanlar] = useState<Plan[]>([]);
  const [isleniyor, setIsleniyor] = useState(false);
  const [mesaj, setMesaj] = useState<string | null>(null);

  const premiumAyarla = useCallback((deger: boolean) => {
    setPremium(deger);
    const v = uygulamaVerisiGuncelle((x) => {
      x.premiumOnbellek = deger;
    });
    // Abonelik bittiyse premium özelliği olan hatırlatmayı da kapat.
    if (!deger && v.hatirlatma.acik) hatirlatmaKapat().catch(() => {});
  }, []);

  // Mağazaya etkin abonelik var mı diye sorar ve premium durumunu günceller. Sonucu da döndürür.
  const aboneligiKontrolEt = useCallback(async () => {
    if (!iap) return false;
    const etkin = await iap.getActiveSubscriptions(ABONELIK_IDLERI);
    const etkinVar = etkin.some((a) => a.isActive && ABONELIK_IDLERI.includes(a.productId));
    premiumAyarla(etkinVar);
    return etkinVar;
  }, [iap, premiumAyarla]);

  useEffect(() => {
    if (!iap) return;
    let iptal = false;

    const guncellemeAboneligi = iap.purchaseUpdatedListener(async (satinAlim) => {
      if (!ABONELIK_IDLERI.includes(satinAlim.productId)) return;
      if (satinAlim.purchaseState === 'purchased') {
        // İşlemi kapatmazsak Google Play 3 gün içinde parayı iade eder, iOS her açılışta tekrar sorar.
        await iap.finishTransaction({ purchase: satinAlim, isConsumable: false }).catch(() => {});
        premiumAyarla(true);
        setMesaj('Teşekkürler! Premium açıldı.');
      } else if (satinAlim.purchaseState === 'pending') {
        setMesaj('Ödemen onay bekliyor. Onaylanınca premium kendiliğinden açılacak.');
      }
      setIsleniyor(false);
    });
    const hataAboneligi = iap.purchaseErrorListener((hata) => {
      setIsleniyor(false);
      if (String(hata.code) === 'user-cancelled') return;
      setMesaj('Satın alma tamamlanamadı. Lütfen biraz sonra tekrar dene.');
    });

    (async () => {
      try {
        await iap.initConnection();
        const urunler = (await iap.fetchProducts({ skus: ABONELIK_IDLERI, type: 'subs' })) ?? [];
        const okunan: Plan[] = ABONELIK_IDLERI.flatMap((id) => {
          const u = urunler.find((x) => x.id === id);
          if (!u) return [];
          // Android'de satın alma için planın "offerToken"ı gerekir (Play Console'daki base plan).
          const teklifler = 'subscriptionOffers' in u && Array.isArray(u.subscriptionOffers) ? u.subscriptionOffers : [];
          const teklif = teklifler.find((t) => t.offerTokenAndroid);
          return [{ id, fiyat: u.displayPrice, offerToken: teklif?.offerTokenAndroid ?? null }];
        });
        if (!iptal) setPlanlar(okunan);
        await aboneligiKontrolEt();
        if (!iptal) setMagaza(okunan.length ? 'hazir' : 'yok');
      } catch {
        if (!iptal) setMagaza('yok');
      }
    })();

    return () => {
      iptal = true;
      guncellemeAboneligi.remove();
      hataAboneligi.remove();
      iap.endConnection().catch(() => {});
    };
  }, [iap, premiumAyarla, aboneligiKontrolEt]);

  const satinAl = useCallback(async (planId: string) => {
    const plan = planlar.find((p) => p.id === planId);
    if (!iap || magaza !== 'hazir' || !plan) return;
    setMesaj(null);
    setIsleniyor(true);
    try {
      await iap.requestPurchase({
        request: {
          apple: { sku: plan.id },
          google: {
            skus: [plan.id],
            subscriptionOffers: plan.offerToken ? [{ sku: plan.id, offerToken: plan.offerToken }] : undefined,
          },
        },
        type: 'subs',
      });
      // Sonuç purchaseUpdatedListener / purchaseErrorListener ile gelir.
    } catch {
      setIsleniyor(false);
      setMesaj('Satın alma başlatılamadı. Lütfen biraz sonra tekrar dene.');
    }
  }, [iap, magaza, planlar]);

  const geriYukle = useCallback(async () => {
    if (!iap) return;
    setMesaj(null);
    setIsleniyor(true);
    try {
      await iap.restorePurchases();
      const bulundu = await aboneligiKontrolEt();
      setMesaj(bulundu ? 'Aboneliğin geri yüklendi.' : 'Bu mağaza hesabında etkin bir premium aboneliği bulunamadı.');
    } catch {
      setMesaj('Mağazaya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.');
    } finally {
      setIsleniyor(false);
    }
  }, [iap, aboneligiKontrolEt]);

  const aboneligiYonet = useCallback(async () => {
    if (!iap) return;
    try {
      await iap.deepLinkToSubscriptions({ packageNameAndroid: ANDROID_PAKET_ADI, skuAndroid: ABONELIK_IDLERI[0] });
    } catch {
      setMesaj('Abonelik sayfası açılamadı. Mağaza uygulamasından Abonelikler bölümüne bakabilirsin.');
    }
  }, [iap]);

  const deger = useMemo<PremiumBaglami>(
    () => ({
      premium,
      magaza,
      planlar,
      isleniyor,
      mesaj,
      satinAl,
      geriYukle,
      aboneligiYonet,
      gelistiriciAc: __DEV__ && !iap ? premiumAyarla : null,
    }),
    [premium, magaza, planlar, isleniyor, mesaj, satinAl, geriYukle, aboneligiYonet, iap, premiumAyarla],
  );

  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>;
}
