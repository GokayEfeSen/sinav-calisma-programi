// Odak (Pomodoro) sayacı: 25 dakika çalış, 5 dakika mola (ya da 50 + 10).
// Çalışılan süre o günün kaydına ve istatistiğe eklenir; tamamlanan gün seriye sayılır.
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Not, Secim, useOrtakStil } from '@/bilesenler';
import { gunKaydi } from '@/gunluk';
import {
  bosDurum,
  calismayiBaslat,
  devamEt,
  duraklat,
  durumOku,
  durumYaz,
  erkenBitir,
  kalanSure,
  suresiDolaniIsle,
  type OdakDurumu,
} from '@/odak';
import { sureYazi } from '@/ortak';
import { Bosluk, stilOlustur, useRenk } from '@/tema';
import { uygulamaVerisiGuncelle, uygulamaVerisiOku } from '@/uygulamaVerisi';

const SURELER: [string, string][] = [
  ['25-5', '25 + 5 dk'],
  ['50-10', '50 + 10 dk'],
  ['15-3', '15 + 3 dk'],
];

function ikiHane(n: number) {
  return String(n).padStart(2, '0');
}

export default function OdakEkrani() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const p = useLocalSearchParams<{ dersId?: string; ders?: string; konu?: string }>();

  const [d, setD] = useState<OdakDurumu>(() => {
    const kayitli = durumOku();
    const { calisma, mola } = uygulamaVerisiOku().odakAyari;
    const calisiyor = kayitli && kayitli.evre !== 'hazir';
    let ilk = calisiyor ? suresiDolaniIsle(kayitli) : { ...bosDurum(calisma, mola), sonMesaj: null };
    // Bugün ekranından bir dersle gelindiyse ve sayaç boştaysa o dersi seç.
    if (ilk.evre === 'hazir' && p.dersId) ilk = { ...ilk, dersId: p.dersId, ders: p.ders ?? '', konu: p.konu ?? '' };
    return ilk;
  });
  const [simdi, setSimdi] = useState(Date.now());
  const [bugun, setBugun] = useState(() => gunKaydi());

  const calisiyor = d.evre !== 'hazir' && d.kalanMs === null;
  useEffect(() => {
    if (!calisiyor) return;
    const t = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(t);
  }, [calisiyor]);

  // Süre dolunca bir sonraki evreye geç.
  useEffect(() => {
    const yeni = suresiDolaniIsle(d, simdi);
    if (yeni !== d) guncelle(yeni);
  }, [simdi, d]);

  function guncelle(yeni: OdakDurumu) {
    durumYaz(yeni);
    setD(yeni);
    setSimdi(Date.now());
    setBugun(gunKaydi());
  }

  function sureSec(deger: string) {
    const [calisma, mola] = deger.split('-').map(Number);
    uygulamaVerisiGuncelle((v) => {
      v.odakAyari = { calisma, mola };
    });
    guncelle({ ...d, calismaDk: calisma, molaDk: mola });
  }

  const kalan = kalanSure(d, simdi);
  const dk = Math.floor(kalan / 60000);
  const sn = Math.floor((kalan % 60000) / 1000);
  const toplam = (d.evre === 'mola' ? d.molaDk : d.calismaDk) * 60000;
  const ilerleme = d.evre === 'hazir' ? 0 : 1 - kalan / toplam;

  return (
    <Ekran>
      {calisiyor && Platform.OS !== 'web' && <EkranAcikKalsin />}
      <Kart>
        <Text style={ortakStil.soluk}>{d.evre === 'mola' ? 'Mola' : 'Odaklanılan ders'}</Text>
        <Baslik>{d.ders || 'Serbest çalışma'}</Baslik>
        {!!d.konu && <Text style={ortakStil.yazi}>{d.konu}</Text>}

        <View
          style={[stil.halka, { borderColor: d.evre === 'mola' ? R.basari : R.ana }]}
          accessible
          accessibilityRole="timer"
          accessibilityLabel={`${d.evre === 'mola' ? 'Molanın' : 'Oturumun'} bitmesine ${dk} dakika ${sn} saniye`}>
          <Text style={stil.sure}>
            {ikiHane(dk)}:{ikiHane(sn)}
          </Text>
          <Text style={ortakStil.soluk}>
            {d.evre === 'hazir' ? 'hazır' : d.evre === 'mola' ? 'mola' : d.kalanMs !== null ? 'duraklatıldı' : 'odaklan'}
          </Text>
        </View>
        <View style={stil.cubuk}>
          <View
            style={[
              stil.cubukDolu,
              { width: `${Math.round(ilerleme * 100)}%`, backgroundColor: d.evre === 'mola' ? R.basari : R.ana },
            ]}
          />
        </View>

        {d.evre === 'hazir' && (
          <>
            <Secim etiket="Süre" secenekler={SURELER} deger={`${d.calismaDk}-${d.molaDk}`} degisti={sureSec} />
            <Buton yazi="Başla" onPress={async () => guncelle(await calismayiBaslat(d))} />
          </>
        )}
        {d.evre !== 'hazir' && d.kalanMs === null && <Buton yazi="Duraklat" onPress={() => guncelle(duraklat(d))} />}
        {d.evre !== 'hazir' && d.kalanMs !== null && <Buton yazi="Devam et" onPress={() => guncelle(devamEt(d))} />}
        {d.evre === 'calisma' && <Buton yazi="Bitir" ikincil onPress={() => guncelle(erkenBitir(d))} />}
        {d.evre === 'mola' && <Buton yazi="Molayı geç" ikincil onPress={() => guncelle(erkenBitir(d))} />}
      </Kart>

      {d.sonMesaj && <Not>{d.sonMesaj}</Not>}

      <Kart>
        <Baslik>Bugün</Baslik>
        <Text style={ortakStil.yazi}>
          {bugun.odakOturum} odak oturumu · {sureYazi(bugun.odakDakika)}
        </Text>
        <Text style={ortakStil.soluk}>
          Süre dolunca telefonuna bildirim gelir; uygulamadan çıksan da sayaç kaldığı yerden devam eder. Çalışırken
          ekran kapanmaz.
        </Text>
        <Buton yazi="Bugün ekranına dön" ikincil onPress={() => (router.canGoBack() ? router.back() : router.navigate('/'))} />
      </Kart>
    </Ekran>
  );
}

/** Sadece sayaç çalışırken ekranın kararmasını engeller. */
function EkranAcikKalsin() {
  useKeepAwake();
  return null;
}

const useStil = stilOlustur((R) =>
  StyleSheet.create({
    halka: {
      alignSelf: 'center',
      width: 220,
      height: 220,
      borderRadius: 110,
      borderWidth: 8,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: Bosluk.m,
    },
    sure: { fontSize: 52, fontWeight: '800', color: R.yazi, fontVariant: ['tabular-nums'] },
    cubuk: { height: 6, borderRadius: 3, backgroundColor: R.cizgi, overflow: 'hidden' },
    cubukDolu: { height: '100%' },
  }),
);
