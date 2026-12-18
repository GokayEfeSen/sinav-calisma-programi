// PREMIUM: Deneme sınavı neti takibi ve gelişim grafiği.
// Net = doğru - yanlış / yanlisGoturu (sınava göre 4 ya da 3, değer sinavlar.js'den gelir).
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Not, Secim, stil as ortakStil } from '@/bilesenler';
import { KISA_AD, SINAV_LISTESI, bugunMetni, seciliSinav, sinavBul, tarihYazi, type Sinav } from '@/ortak';
import { PremiumGerekli } from '@/premium/PremiumGerekli';
import { Bosluk, Renk } from '@/tema';
import { net, uygulamaVerisiGuncelle, uygulamaVerisiOku, yeniId, type DenemeSonucu } from '@/uygulamaVerisi';

export default function DenemelerEkrani() {
  return (
    <PremiumGerekli>
      <Denemeler />
    </PremiumGerekli>
  );
}

export function toplamNet(d: DenemeSonucu, sinav: Sinav) {
  const goturu = sinav.yanlisGoturu ?? 4;
  const t = Object.values(d.dersler).reduce((s, x) => s + net(x.dogru, x.yanlis, goturu), 0);
  return Math.round(t * 100) / 100;
}

function Denemeler() {
  const [sinavId, setSinavId] = useState(() => seciliSinav().id);
  const [denemeler, setDenemeler] = useState(() => uygulamaVerisiOku().denemeler);
  const [ekleniyor, setEkleniyor] = useState(false);
  const sinav = sinavBul(sinavId);
  const liste = denemeler.filter((d) => d.sinavId === sinavId).sort((a, b) => a.tarih.localeCompare(b.tarih));

  function sil(id: string) {
    Alert.alert('Deneme silinsin mi?', 'Bu deneme sonucunu silmek geri alınamaz.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => setDenemeler(uygulamaVerisiGuncelle((v) => { v.denemeler = v.denemeler.filter((d) => d.id !== id); }).denemeler),
      },
    ]);
  }

  return (
    <Ekran>
      <Secim
        etiket="Sınav"
        secenekler={SINAV_LISTESI.map((s) => [s.id, KISA_AD[s.id] ?? s.id] as [string, string])}
        deger={sinavId}
        degisti={(id) => {
          setSinavId(id);
          setEkleniyor(false);
        }}
      />

      {ekleniyor ? (
        <DenemeFormu
          sinav={sinav}
          sira={liste.length + 1}
          kaydet={(d) => {
            setDenemeler(uygulamaVerisiGuncelle((v) => { v.denemeler.push(d); }).denemeler);
            setEkleniyor(false);
          }}
          vazgec={() => setEkleniyor(false)}
        />
      ) : (
        <Buton yazi="Yeni deneme ekle" onPress={() => setEkleniyor(true)} />
      )}

      <Kart>
        <Baslik>Toplam net gelişimi</Baslik>
        {liste.length === 0 ? (
          <Text style={ortakStil.soluk}>Henüz deneme eklemedin. İlk denemeni ekleyince grafik burada görünecek.</Text>
        ) : (
          <NetGrafigi degerler={liste.slice(-10).map((d) => ({ etiket: tarihYazi(d.tarih, false), deger: toplamNet(d, sinav) }))} />
        )}
      </Kart>

      {[...liste].reverse().map((d) => (
        <Kart key={d.id}>
          <View style={stil.basSatir}>
            <View style={{ flex: 1 }}>
              <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{d.ad}</Text>
              <Text style={ortakStil.soluk}>{tarihYazi(d.tarih)}</Text>
            </View>
            <Text style={stil.buyukNet}>{toplamNet(d, sinav)}</Text>
          </View>
          {sinav.dersler.map((ders) => {
            const x = d.dersler[ders.id];
            if (!x) return null;
            return (
              <View key={ders.id} style={stil.dersSatir}>
                <Text style={[ortakStil.yazi, { flex: 1 }]}>{ders.ad}</Text>
                <Text style={ortakStil.soluk}>
                  {x.dogru}D {x.yanlis}Y · {net(x.dogru, x.yanlis, sinav.yanlisGoturu ?? 4)} net
                </Text>
              </View>
            );
          })}
          <Pressable onPress={() => sil(d.id)} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
            <Text style={{ color: Renk.hata, fontWeight: '600' }}>Sil</Text>
          </Pressable>
        </Kart>
      ))}
    </Ekran>
  );
}

function DenemeFormu({
  sinav,
  sira,
  kaydet,
  vazgec,
}: {
  sinav: Sinav;
  sira: number;
  kaydet: (d: DenemeSonucu) => void;
  vazgec: () => void;
}) {
  const [ad, setAd] = useState(`${sira}. ${KISA_AD[sinav.id] ?? ''} denemesi`.trim());
  const [degerler, setDegerler] = useState<Record<string, { dogru: string; yanlis: string }>>({});
  const [hata, setHata] = useState<string | null>(null);

  function sayi(m: string | undefined) {
    const n = Number((m ?? '').trim() || '0');
    return Number.isInteger(n) && n >= 0 ? n : NaN;
  }

  function tamam() {
    const dersler: DenemeSonucu['dersler'] = {};
    for (const d of sinav.dersler) {
      const dogru = sayi(degerler[d.id]?.dogru);
      const yanlis = sayi(degerler[d.id]?.yanlis);
      if (Number.isNaN(dogru) || Number.isNaN(yanlis)) {
        setHata(`${d.ad}: doğru ve yanlış sayısı 0 ya da pozitif tam sayı olmalı.`);
        return;
      }
      if (dogru + yanlis > d.soruSayisi) {
        setHata(`${d.ad}: doğru + yanlış, soru sayısını (${d.soruSayisi}) geçemez.`);
        return;
      }
      dersler[d.id] = { dogru, yanlis };
    }
    kaydet({ id: yeniId(), sinavId: sinav.id, tarih: bugunMetni(), ad: ad.trim() || 'Deneme', dersler });
  }

  return (
    <Kart>
      <Baslik>Yeni deneme</Baslik>
      <TextInput value={ad} onChangeText={setAd} accessibilityLabel="Deneme adı" style={stil.girdi} />
      <Text style={ortakStil.soluk}>
        Boş bıraktığın kutular 0 sayılır. {sinav.yanlisGoturu ?? 4} yanlış 1 doğruyu götürür.
      </Text>
      {sinav.dersler.map((d) => (
        <View key={d.id} style={stil.formSatir}>
          <Text style={[ortakStil.yazi, { flex: 1 }]}>
            {d.ad} <Text style={ortakStil.soluk}>({d.soruSayisi})</Text>
          </Text>
          <TextInput
            value={degerler[d.id]?.dogru ?? ''}
            onChangeText={(t) => setDegerler({ ...degerler, [d.id]: { dogru: t, yanlis: degerler[d.id]?.yanlis ?? '' } })}
            keyboardType="number-pad"
            placeholder="D"
            accessibilityLabel={`${d.ad} doğru sayısı`}
            style={stil.kucukGirdi}
          />
          <TextInput
            value={degerler[d.id]?.yanlis ?? ''}
            onChangeText={(t) => setDegerler({ ...degerler, [d.id]: { dogru: degerler[d.id]?.dogru ?? '', yanlis: t } })}
            keyboardType="number-pad"
            placeholder="Y"
            accessibilityLabel={`${d.ad} yanlış sayısı`}
            style={stil.kucukGirdi}
          />
        </View>
      ))}
      {hata && <Not hata>{hata}</Not>}
      <Buton yazi="Kaydet" onPress={tamam} />
      <Buton yazi="Vazgeç" ikincil onPress={vazgec} />
    </Kart>
  );
}

const CUBUK_BOYU = 130; // en yüksek çubuğun boyu (piksel)

/** Basit çubuk grafik (ek kütüphane kullanmadan). */
export function NetGrafigi({ degerler }: { degerler: { etiket: string; deger: number }[] }) {
  const enBuyuk = Math.max(1, ...degerler.map((d) => d.deger));
  return (
    <View style={stil.grafik} accessible accessibilityLabel={`Son ${degerler.length} denemenin toplam netleri: ${degerler.map((d) => d.deger).join(', ')}`}>
      {degerler.map((d, i) => (
        <View key={i} style={stil.cubukKap}>
          <Text style={stil.cubukDeger}>{Math.round(d.deger)}</Text>
          <View style={[stil.cubuk, { height: Math.max(3, (Math.max(0, d.deger) / enBuyuk) * CUBUK_BOYU) }]} />
          <Text style={stil.cubukEtiket} numberOfLines={1}>
            {d.etiket}
          </Text>
        </View>
      ))}
    </View>
  );
}

const stil = StyleSheet.create({
  basSatir: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.m },
  buyukNet: { fontSize: 28, fontWeight: '800', color: Renk.ana },
  dersSatir: { flexDirection: 'row', gap: Bosluk.m, borderTopWidth: 1, borderTopColor: '#eef0f2', paddingTop: 6 },
  formSatir: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.s },
  girdi: {
    borderWidth: 1,
    borderColor: '#8c959f',
    borderRadius: 8,
    paddingHorizontal: Bosluk.m,
    paddingVertical: 10,
    fontSize: 16,
    color: Renk.yazi,
    backgroundColor: '#fff',
  },
  kucukGirdi: {
    width: 56,
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#8c959f',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    color: Renk.yazi,
    backgroundColor: '#fff',
  },
  grafik: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  cubukKap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  cubuk: { width: '70%', backgroundColor: Renk.ana, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  cubukDeger: { fontSize: 12, color: Renk.yazi, fontWeight: '700', marginBottom: 2 },
  cubukEtiket: { fontSize: 10, color: Renk.soluk, marginTop: 4 },
});
