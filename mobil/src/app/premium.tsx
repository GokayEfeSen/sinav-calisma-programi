// "Premium" sekmesi: şimdilik sadece TANITIM. Satın alma henüz bağlı değil.
// KURAL (CLAUDE.md 12.3): Premium yalnızca App Store / Google Play ödemesiyle satılır.
// Bu ekranda web'e satış linki, başka ödeme yolu veya sabit yazılmış fiyat OLMAZ;
// fiyat, mağaza bağlandığında mağazadan (TL, KDV dahil) okunup gösterilecek.
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Baslik, Ekran, Kart, Not, stil as ortakStil } from '@/bilesenler';
import { Bosluk, Renk } from '@/tema';

type IkonAdi = ComponentProps<typeof Ionicons>['name'];

const OZELLIKLER: [IkonAdi, string, string][] = [
  ['stats-chart-outline', 'Ayrıntılı istatistik', 'Hangi derse ne kadar çalıştığın, haftalık ilerleme.'],
  ['trending-up-outline', 'Deneme neti takibi', 'Deneme sınavı netlerini gir, gelişimini grafikte gör.'],
  ['notifications-outline', 'Hatırlatmalar', 'Günün çalışma saatinde küçük bir bildirim.'],
  ['albums-outline', 'Birden fazla program', 'Örneğin TYT ve KPSS için ayrı programlar.'],
];

export default function PremiumEkrani() {
  return (
    <Ekran>
      <Kart>
        <Baslik>Premium çok yakında</Baslik>
        <Text style={ortakStil.yazi}>
          Program oluşturma, konu takibi ve geri sayım her zaman ücretsiz kalacak. Premium şu ek özellikleri
          getirecek:
        </Text>
        {OZELLIKLER.map(([ikon, ad, aciklama]) => (
          <View key={ad} style={stil.satir}>
            <View style={stil.ikonKutu}>
              <Ionicons name={ikon} size={22} color={Renk.ana} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>
                {ad} <Ionicons name="lock-closed" size={14} color={Renk.soluk} />
              </Text>
              <Text style={ortakStil.soluk}>{aciklama}</Text>
            </View>
          </View>
        ))}
      </Kart>
      <Not>
        Satın alma, App Store veya Google Play hesabınla yapılacak; ayrıca hesap açman gerekmeyecek.
      </Not>
    </Ekran>
  );
}

const stil = StyleSheet.create({
  satir: { flexDirection: 'row', gap: Bosluk.m, alignItems: 'flex-start' },
  ikonKutu: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Renk.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
