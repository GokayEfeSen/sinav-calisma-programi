// "Hakkında" sekmesi: verilerin nerede durduğu, gizlilik politikası, kaynaklar.
import Constants from 'expo-constants';
import { Linking, Text } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Secim, useOrtakStil } from '@/bilesenler';
import { ILETISIM_EPOSTA, SINAVLAR, SON_GUNCELLEME, WEB_SITESI, tarihYazi } from '@/ortak';
import { useTema, type TemaTercihi } from '@/tema';

export default function HakkindaEkrani() {
  const ortakStil = useOrtakStil();
  const { tercih, tercihDegistir } = useTema();
  return (
    <Ekran>
      <Kart>
        <Baslik>Görünüm</Baslik>
        <Secim<TemaTercihi>
          etiket="Tema"
          secenekler={[
            ['sistem', 'Telefona göre'],
            ['acik', 'Açık'],
            ['koyu', 'Koyu'],
          ]}
          deger={tercih}
          degisti={tercihDegistir}
        />
        <Text style={ortakStil.soluk}>"Telefona göre" seçiliyken telefonun karanlık modu açılınca uygulama da koyulaşır.</Text>
      </Kart>

      <Kart>
        <Baslik>Verilerin sende kalır</Baslik>
        <Text style={ortakStil.yazi}>
          Hesap açman gerekmez. Programın, işaretlediğin konular ve deneme sonuçların sadece bu telefonda
          saklanır; hiçbir sunucuya gönderilmez. Uygulamayı silersen bu veriler de silinir.
        </Text>
        <Buton
          yazi="Gizlilik politikası"
          ikincil
          onPress={() => Linking.openURL(`${WEB_SITESI}gizlilik-politikasi/`)}
        />
        <Buton
          yazi="Kullanım koşulları"
          ikincil
          onPress={() => Linking.openURL(`${WEB_SITESI}kullanim-kosullari/`)}
        />
      </Kart>

      <Kart>
        <Baslik>Sınav tarihleri</Baslik>
        {Object.values(SINAVLAR).filter((s) => !s.aytTarih).map((s) => (
          <Text key={s.id} style={ortakStil.yazi}>
            {s.ad}: {tarihYazi(s.tarih)}
            {s.tarihDogrulandi ? '' : ' (tahmini)'}
            {'\n'}
            <Text style={ortakStil.soluk}>Kaynak: {s.tarihKaynak}</Text>
          </Text>
        ))}
        {SINAVLAR['yks-say']?.aytTarih && (
          <Text style={ortakStil.yazi}>
            YKS - AYT ve YDT: {tarihYazi(SINAVLAR['yks-say'].aytTarih)}
            {'\n'}
            <Text style={ortakStil.soluk}>TYT'den bir gün sonra. Kaynak: {SINAVLAR['yks-say'].tarihKaynak}</Text>
          </Text>
        )}
        <Text style={ortakStil.soluk}>
          Son güncelleme: {SON_GUNCELLEME}. Kesin bilgi için ÖSYM ve MEB'in resmî duyurularına bak. Bu uygulama
          ÖSYM ya da MEB ile bağlantılı değildir.
        </Text>
      </Kart>

      <Kart>
        <Baslik>Web sitesi</Baslik>
        <Text style={ortakStil.yazi}>
          Çalışma programı rehberleri ve konu listeleri web sitemizde de var.
        </Text>
        <Buton yazi="Siteyi aç" ikincil onPress={() => Linking.openURL(WEB_SITESI)} />
      </Kart>

      <Kart>
        <Baslik>İletişim</Baslik>
        <Text style={ortakStil.yazi}>
          Öneri, hata bildirimi ya da abonelikle ilgili soruların için bize yaz: {ILETISIM_EPOSTA}
        </Text>
        <Buton yazi="E-posta gönder" ikincil onPress={() => Linking.openURL(`mailto:${ILETISIM_EPOSTA}`)} />
      </Kart>

      <Text style={ortakStil.soluk}>Sürüm {Constants.expoConfig?.version ?? ''}</Text>
    </Ekran>
  );
}
