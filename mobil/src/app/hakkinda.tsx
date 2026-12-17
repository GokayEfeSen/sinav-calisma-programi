// "Hakkında" sekmesi: verilerin nerede durduğu, gizlilik politikası, kaynaklar.
import Constants from 'expo-constants';
import { Linking, Text } from 'react-native';

import { Baslik, Buton, Ekran, Kart, stil as ortakStil } from '@/bilesenler';
import { SINAVLAR, SON_GUNCELLEME, WEB_SITESI, tarihYazi } from '@/ortak';

export default function HakkindaEkrani() {
  return (
    <Ekran>
      <Kart>
        <Baslik>Verilerin sende kalır</Baslik>
        <Text style={ortakStil.yazi}>
          Hesap açman gerekmez. Programın ve işaretlediğin konular sadece bu telefonda saklanır; hiçbir sunucuya
          gönderilmez. Uygulamayı silersen bu veriler de silinir.
        </Text>
        <Buton
          yazi="Gizlilik politikası"
          ikincil
          onPress={() => Linking.openURL(`${WEB_SITESI}gizlilik-politikasi/`)}
        />
      </Kart>

      <Kart>
        <Baslik>Sınav tarihleri</Baslik>
        {Object.values(SINAVLAR).map((s) => (
          <Text key={s.id} style={ortakStil.yazi}>
            {s.ad}: {tarihYazi(s.tarih)}
            {s.tarihDogrulandi ? '' : ' (tahmini)'}
            {'\n'}
            <Text style={ortakStil.soluk}>Kaynak: {s.tarihKaynak}</Text>
          </Text>
        ))}
        <Text style={ortakStil.soluk}>Son güncelleme: {SON_GUNCELLEME}</Text>
      </Kart>

      <Kart>
        <Baslik>Web sitesi</Baslik>
        <Text style={ortakStil.yazi}>
          Çalışma programı rehberleri ve konu listeleri web sitemizde de var.
        </Text>
        <Buton yazi="Siteyi aç" ikincil onPress={() => Linking.openURL(WEB_SITESI)} />
      </Kart>

      <Text style={ortakStil.soluk}>Sürüm {Constants.expoConfig?.version ?? ''}</Text>
    </Ekran>
  );
}
