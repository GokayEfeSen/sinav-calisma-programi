// PREMIUM: Günlük hatırlatma saatini seçme.
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Not, Secim, useOrtakStil } from '@/bilesenler';
import { hatirlatmaAyari, hatirlatmaKapat, hatirlatmaKur } from '@/hatirlatma';
import { PremiumGerekli } from '@/premium/PremiumGerekli';
import { Bosluk, stilOlustur, useRenk } from '@/tema';

export default function HatirlatmaEkrani() {
  return (
    <PremiumGerekli>
      <Hatirlatma />
    </PremiumGerekli>
  );
}

function iki(n: number) {
  return String(n).padStart(2, '0');
}

function Hatirlatma() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const ilk = hatirlatmaAyari();
  const [acik, setAcik] = useState(ilk.acik);
  const [saat, setSaat] = useState(ilk.saat);
  const [dakika, setDakika] = useState(ilk.dakika);
  const [mesaj, setMesaj] = useState<{ metin: string; hata?: boolean } | null>(null);

  async function kaydet(yeniAcik = acik) {
    setMesaj(null);
    if (!yeniAcik) {
      await hatirlatmaKapat();
      setAcik(false);
      setMesaj({ metin: 'Hatırlatma kapatıldı.' });
      return;
    }
    const tamam = await hatirlatmaKur(saat, dakika).catch(() => false);
    setAcik(tamam);
    setMesaj(
      tamam
        ? { metin: `Her gün ${iki(saat)}:${iki(dakika)}'da hatırlatacağım.` }
        : { metin: 'Bildirim izni verilmedi. Telefonun Ayarlar > Bildirimler bölümünden izin verebilirsin.', hata: true },
    );
  }

  return (
    <Ekran>
      <Kart>
        <View style={stil.satir}>
          <View style={{ flex: 1 }}>
            <Baslik>Günlük hatırlatma</Baslik>
            <Text style={ortakStil.soluk}>Seçtiğin saatte telefonuna küçük bir bildirim gelir.</Text>
          </View>
          <Switch
            value={acik}
            onValueChange={(d) => kaydet(d)}
            trackColor={{ true: R.ana }}
            accessibilityLabel="Günlük hatırlatma"
          />
        </View>
      </Kart>

      <Kart>
        <Baslik>Saat</Baslik>
        <View style={stil.saatSatir}>
          <Pressable
            onPress={() => setSaat((saat + 23) % 24)}
            accessibilityRole="button"
            accessibilityLabel="Bir saat geri"
            style={stil.ok}>
            <Text style={stil.okYazi}>−</Text>
          </Pressable>
          <Text style={stil.saat} accessibilityLiveRegion="polite">
            {iki(saat)}:{iki(dakika)}
          </Text>
          <Pressable
            onPress={() => setSaat((saat + 1) % 24)}
            accessibilityRole="button"
            accessibilityLabel="Bir saat ileri"
            style={stil.ok}>
            <Text style={stil.okYazi}>+</Text>
          </Pressable>
        </View>
        <Secim
          etiket="Dakika"
          secenekler={[0, 15, 30, 45].map((d) => [d, `:${iki(d)}`] as [number, string])}
          deger={dakika}
          degisti={setDakika}
        />
        <Buton yazi="Kaydet ve aç" onPress={() => kaydet(true)} />
      </Kart>
      {mesaj && <Not hata={mesaj.hata}>{mesaj.metin}</Not>}
    </Ekran>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.m },
  saatSatir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Bosluk.xl },
  saat: { fontSize: 40, fontWeight: '800', color: R.yazi, minWidth: 130, textAlign: 'center' },
  ok: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: R.cizgi,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: R.kart,
  },
  okYazi: { fontSize: 28, color: R.ana },
}));
