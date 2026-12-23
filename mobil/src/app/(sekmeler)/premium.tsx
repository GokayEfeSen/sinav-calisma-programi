// "Premium" sekmesi.
// - Premium yoksa: özellikleri tanıtır, mağaza fiyatını gösterir, "Satın al" ve "Satın alımları geri yükle".
// - Premium varsa: premium ekranlarına giriş.
// KURAL (CLAUDE.md 12.3): Satış SADECE App Store / Google Play ödemesiyle. Web'e satış linki,
// başka ödeme yolu veya elle yazılmış fiyat OLMAZ. Fiyat mağazadan okunur (TL, KDV dahil).
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Not, useOrtakStil } from '@/bilesenler';
import { WEB_SITESI } from '@/ortak';
import { ABONELIKLER } from '@/premium/ayarlar';
import { usePremium } from '@/premium/PremiumSaglayici';
import { Bosluk, stilOlustur, useRenk } from '@/tema';

type IkonAdi = ComponentProps<typeof Ionicons>['name'];

const OZELLIKLER: { ikon: IkonAdi; ad: string; aciklama: string; yol: Href }[] = [
  { ikon: 'trending-up-outline', ad: 'Deneme neti takibi', aciklama: 'Deneme netlerini gir, gelişimini grafikte gör.', yol: '/denemeler' },
  { ikon: 'stats-chart-outline', ad: 'Ayrıntılı istatistik', aciklama: 'Ders ders ilerleme, haftalık odak süresi grafiği, süre dağılımı, net ortalamaları.', yol: '/istatistik' },
  { ikon: 'notifications-outline', ad: 'Günlük hatırlatma', aciklama: 'Seçtiğin saatte "çalışma vakti" bildirimi.', yol: '/hatirlatma' },
  { ikon: 'albums-outline', ad: 'Birden fazla program', aciklama: 'Farklı sınavlar ya da ayarlar için programlarını kaydet, aralarında geç.', yol: '/programlar' },
];

export default function PremiumEkrani() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const p = usePremium();
  const [secili, setSecili] = useState<string>(ABONELIKLER[0].id);
  const seciliPlan = p.planlar.find((x) => x.id === secili) ?? p.planlar[0];
  const seciliDonem = ABONELIKLER.find((a) => a.id === seciliPlan?.id)?.donem ?? '';

  if (p.premium) {
    return (
      <Ekran>
        <Kart>
          <Baslik>Premium açık</Baslik>
          <Text style={ortakStil.soluk}>Desteğin için teşekkürler. Premium özelliklerin:</Text>
        </Kart>
        {OZELLIKLER.map((o) => (
          <Pressable
            key={o.ad}
            onPress={() => router.push(o.yol)}
            accessibilityRole="button"
            style={[ortakStil.kart, stil.satir]}>
              <OzellikIkonu ad={o.ikon} />
              <View style={{ flex: 1 }}>
                <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{o.ad}</Text>
                <Text style={ortakStil.soluk}>{o.aciklama}</Text>
              </View>
            <Ionicons name="chevron-forward" size={20} color={R.soluk} />
          </Pressable>
        ))}
        {p.magaza !== 'yok' && <Buton yazi="Aboneliği yönet" ikincil onPress={p.aboneligiYonet} />}
        {p.gelistiriciAc && <Buton yazi="Geliştirici: premium'u kapat" ikincil onPress={() => p.gelistiriciAc?.(false)} />}
      </Ekran>
    );
  }

  return (
    <Ekran>
      <Kart>
        <Baslik>Premium ile daha fazlası</Baslik>
        <Text style={ortakStil.yazi}>
          Program oluşturma, konu takibi ve geri sayım her zaman ücretsiz. Premium aboneliği şu özellikleri
          açar:
        </Text>
        {OZELLIKLER.map((o) => (
          <View key={o.ad} style={stil.satir}>
            <OzellikIkonu ad={o.ikon} />
            <View style={{ flex: 1 }}>
              <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{o.ad}</Text>
              <Text style={ortakStil.soluk}>{o.aciklama}</Text>
            </View>
          </View>
        ))}
      </Kart>

      {p.magaza === 'baglaniyor' && <ActivityIndicator color={R.ana} />}
      {p.magaza === 'hazir' && seciliPlan && (
        <>
          <View style={{ gap: Bosluk.s }} accessibilityRole="radiogroup" accessibilityLabel="Abonelik planı">
            {ABONELIKLER.map((a) => {
              const plan = p.planlar.find((x) => x.id === a.id);
              if (!plan) return null;
              const sec = plan.id === seciliPlan.id;
              return (
                <Pressable
                  key={a.id}
                  onPress={() => setSecili(a.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: sec }}
                  style={[stil.plan, sec && stil.planSecili]}>
                  <View style={[stil.radyo, sec && stil.radyoSecili]} />
                  <Text style={[ortakStil.yazi, { flex: 1, fontWeight: '700' }]}>{a.ad}</Text>
                  <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>
                    {plan.fiyat} / {a.donem}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Buton
            yazi={p.isleniyor ? 'Bekleniyor…' : `Abone ol · ${seciliPlan.fiyat} / ${seciliDonem}`}
            onPress={() => p.satinAl(seciliPlan.id)}
          />
          {/* Otomatik yenilenen abonelik için mağazaların istediği bilgilendirme (Apple 3.1.2). */}
          <Text style={[ortakStil.soluk, { textAlign: 'center' }]}>
            Ödeme, onayladığında {Platform.OS === 'ios' ? 'Apple Kimliği' : 'Google Play'} hesabından alınır.
            Abonelik, dönem bitmeden en az 24 saat önce iptal edilmezse aynı süre ve fiyatla otomatik yenilenir.
            Aboneliğini {Platform.OS === 'ios' ? 'Ayarlar > Apple Kimliği > Abonelikler' : 'Play Store > Ödemeler ve abonelikler'}{' '}
            bölümünden yönetebilir ya da iptal edebilirsin. 18 yaşından küçüksen abone olmadan önce velinden izin al.
          </Text>
        </>
      )}
      {p.magaza === 'yok' && (
        <Not>
          Satın alma şu an kullanılamıyor. İnternet bağlantını kontrol et; sorun sürerse uygulamayı mağazadan
          güncelle.
        </Not>
      )}
      {p.magaza !== 'baglaniyor' && (
        <Buton yazi="Satın alımları geri yükle" ikincil onPress={p.geriYukle} />
      )}
      {p.mesaj && <Not>{p.mesaj}</Not>}

      <View style={stil.linkler}>
        <Text
          style={stil.link}
          accessibilityRole="link"
          onPress={() => Linking.openURL(`${WEB_SITESI}kullanim-kosullari/`)}>
          Kullanım koşulları
        </Text>
        <Text
          style={stil.link}
          accessibilityRole="link"
          onPress={() => Linking.openURL(`${WEB_SITESI}gizlilik-politikasi/`)}>
          Gizlilik politikası
        </Text>
      </View>

      {p.gelistiriciAc && <Buton yazi="Geliştirici: premium'u aç (sadece test)" ikincil onPress={() => p.gelistiriciAc?.(true)} />}
    </Ekran>
  );
}

function OzellikIkonu({ ad }: { ad: IkonAdi }) {
  const R = useRenk();
  const stil = useStil();
  return (
    <View style={stil.ikonKutu}>
      <Ionicons name={ad} size={22} color={R.ana} />
    </View>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Bosluk.m,
    borderWidth: 1,
    borderColor: R.cizgi,
    borderRadius: 8,
    padding: Bosluk.m,
    minHeight: 52,
    backgroundColor: R.kart,
  },
  planSecili: { borderColor: R.ana, backgroundColor: R.anaAcik },
  radyo: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: R.secimCizgi },
  radyoSecili: { borderColor: R.ana, borderWidth: 6 },
  satir: { flexDirection: 'row', gap: Bosluk.m, alignItems: 'center' },
  ikonKutu: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: R.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkler: { flexDirection: 'row', justifyContent: 'center', gap: Bosluk.xl },
  link: { color: R.ana, fontSize: 15, textDecorationLine: 'underline', paddingVertical: Bosluk.s },
}));
