// "Konular" sekmesi: biten konuları işaretleme ve ilerleme yüzdesi.
// İşaretler web sitesindeki konu takibiyle aynı biçimde saklanır (depolama.js), ama telefonun içinde kalır.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Baslik, Buton, Ekran, IlerlemeCubugu, Kart, Not, Secim, useOrtakStil } from '@/bilesenler';
import { KISA_AD, SINAVLAR, bitenKonular, konuAnahtari, konuIsaretle, veriOku } from '@/ortak';
import { konuTekrariAyarla } from '@/gunluk';
import { yedegiPaylas, yedekDosyasiSec, yedegiYukle } from '@/yedek';
import { Bosluk, stilOlustur, useRenk } from '@/tema';

type Sinav = (typeof SINAVLAR)[keyof typeof SINAVLAR];
const SINAV_LISTESI = Object.values(SINAVLAR) as Sinav[];

function yuzde(biten: number, toplam: number) {
  return toplam ? Math.round((biten / toplam) * 100) : 0;
}

export default function KonularEkrani() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const [sinavId, setSinavId] = useState<string>(SINAV_LISTESI[0].id);
  const [biten, setBiten] = useState<Set<string>>(new Set());
  const [acik, setAcik] = useState<Record<string, boolean>>({});
  const [mesaj, setMesaj] = useState<{ metin: string; hata?: boolean } | null>(null);

  // Sekmeye gelince: programda seçilen sınavla aç ve işaretleri oku.
  useFocusEffect(
    useCallback(() => {
      const kayitli = veriOku().ayarlar?.sinavId;
      const id = kayitli && kayitli in SINAVLAR ? kayitli : SINAV_LISTESI[0].id;
      setSinavId(id);
      setBiten(bitenKonular(id));
    }, []),
  );

  const sinav = SINAVLAR[sinavId as keyof typeof SINAVLAR] as Sinav;

  function sinavDegistir(id: string) {
    setSinavId(id);
    setBiten(bitenKonular(id));
  }

  function degistir(anahtar: string, ders: { id: string; ad: string }, konu: string) {
    const yeni = new Set(biten);
    const bitti = !yeni.has(anahtar);
    if (bitti) yeni.add(anahtar);
    else yeni.delete(anahtar);
    setBiten(yeni);
    konuIsaretle(sinav.id, anahtar, bitti);
    konuTekrariAyarla(sinav.id, ders, konu, bitti);
  }

  const toplam = sinav.dersler.reduce((t, d) => t + d.konular.length, 0);
  const sayi = sinav.dersler.reduce(
    (t, d) => t + d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length,
    0,
  );

  return (
    <Ekran>
      <Secim
        etiket="Sınav"
        secenekler={SINAV_LISTESI.map((s) => [s.id, KISA_AD[s.id] ?? s.id] as [string, string])}
        deger={sinavId}
        degisti={sinavDegistir}
      />
      <Kart>
        <Baslik>{sinav.ad}</Baslik>
        <Text style={ortakStil.yazi}>
          Toplam ilerleme: {sayi}/{toplam} konu (%{yuzde(sayi, toplam)})
        </Text>
        <IlerlemeCubugu yuzde={yuzde(sayi, toplam)} />
        <Text style={ortakStil.soluk}>
          Bitirdiğin konular unutulmasın diye 1, 7 ve 30 gün sonra Bugün ekranında tekrar için hatırlatılır.
        </Text>
      </Kart>

      {sinav.dersler.map((d) => {
        const dersSayi = d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length;
        const anahtarDers = `${sinav.id}-${d.id}`;
        const acikMi = acik[anahtarDers] ?? false;
        return (
          <Kart key={anahtarDers}>
            <Pressable
              onPress={() => setAcik({ ...acik, [anahtarDers]: !acikMi })}
              accessibilityRole="button"
              accessibilityState={{ expanded: acikMi }}
              style={stil.dersBaslik}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{d.ad}</Text>
                <Text style={ortakStil.soluk}>
                  {dersSayi}/{d.konular.length} · %{yuzde(dersSayi, d.konular.length)}
                </Text>
              </View>
              <Ionicons name={acikMi ? 'chevron-up' : 'chevron-down'} size={22} color={R.soluk} />
            </Pressable>
            <IlerlemeCubugu yuzde={yuzde(dersSayi, d.konular.length)} />
            {acikMi &&
              d.konular.map((k) => {
                const anahtar = konuAnahtari(d.id, k);
                const isaretli = biten.has(anahtar);
                return (
                  <Pressable
                    key={anahtar}
                    onPress={() => degistir(anahtar, d, k)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isaretli }}
                    style={stil.konu}>
                    <Ionicons
                      name={isaretli ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={isaretli ? R.basari : R.secimCizgi}
                    />
                    <Text style={[ortakStil.yazi, { flex: 1 }, isaretli && { color: R.soluk }]}>{k}</Text>
                  </Pressable>
                );
              })}
          </Kart>
        );
      })}

      {sinav.konularTaslak && (
        <Text style={ortakStil.soluk}>Konu listesi taslaktır; MEB ve ÖSYM müfredatına göre gözden geçirilmektedir.</Text>
      )}

      <Not>
        Programın ve işaretlerin sadece bu telefonda saklanır. Uygulamayı silersen gider. Telefon değiştirmeden
        önce yedek dosyasını kaydet (ör. Dosyalar'a ya da kendi e-postana), yeni telefonda "Yedeği yükle" ile geri al.
      </Not>
      <Buton
        yazi="Yedeği kaydet / paylaş"
        ikincil
        onPress={async () => {
          try {
            await yedegiPaylas();
          } catch {
            setMesaj({ metin: 'Yedek dosyası oluşturulamadı.', hata: true });
          }
        }}
      />
      <Buton
        yazi="Yedeği yükle"
        ikincil
        onPress={async () => {
          setMesaj(null);
          try {
            const metin = await yedekDosyasiSec();
            if (metin === null) return;
            Alert.alert(
              'Yedek yüklensin mi?',
              'Bu telefondaki program ayarların ve konu işaretlerin yedektekilerle değiştirilir.',
              [
                { text: 'Vazgeç', style: 'cancel' },
                {
                  text: 'Yükle',
                  onPress: () => {
                    try {
                      yedegiYukle(metin);
                      setBiten(bitenKonular(sinavId));
                      setMesaj({ metin: 'Yedek yüklendi.' });
                    } catch (hata) {
                      setMesaj({ metin: hata instanceof Error ? hata.message : 'Yedek yüklenemedi.', hata: true });
                    }
                  },
                },
              ],
            );
          } catch {
            setMesaj({ metin: 'Dosya okunamadı.', hata: true });
          }
        }}
      />
      {mesaj && <Not hata={mesaj.hata}>{mesaj.metin}</Not>}
    </Ekran>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  dersBaslik: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.m, minHeight: 44 },
  konu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Bosluk.m,
    minHeight: 44,
    paddingVertical: 4,
  },
}));
