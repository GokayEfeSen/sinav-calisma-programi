// PREMIUM: Birden fazla program. Şu anki program ayarlarını bir adla kaydeder,
// kayıtlı programlar arasında geçiş yapar. Konu işaretleri sınava göre zaten ayrı tutulur.
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Baslik, Buton, Ekran, Kart, Not, useOrtakStil } from '@/bilesenler';
import { KISA_AD, ayarlariKaydet, sinavBul, sureYazi, tarihYazi, veriOku } from '@/ortak';
import { PremiumGerekli } from '@/premium/PremiumGerekli';
import { Bosluk, stilOlustur, useRenk } from '@/tema';
import { widgetGuncelle } from '@/widget';
import { uygulamaVerisiGuncelle, uygulamaVerisiOku, yeniId } from '@/uygulamaVerisi';

export default function ProgramlarEkrani() {
  return (
    <PremiumGerekli>
      <Programlar />
    </PremiumGerekli>
  );
}

function Programlar() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const [programlar, setProgramlar] = useState(() => uygulamaVerisiOku().programlar);
  const [ad, setAd] = useState('');
  const [mesaj, setMesaj] = useState<string | null>(null);
  const simdiki = veriOku().ayarlar;

  function kaydet() {
    if (!simdiki) return;
    const isim = ad.trim() || `${KISA_AD[simdiki.sinavId] ?? 'Program'} · günde ${sureYazi(Math.floor(simdiki.gunlukSaat * 60))}`;
    setProgramlar(uygulamaVerisiGuncelle((v) => { v.programlar.push({ id: yeniId(), ad: isim, ayarlar: simdiki }); }).programlar);
    setAd('');
    setMesaj(`"${isim}" kaydedildi.`);
  }

  function kullan(id: string) {
    const p = programlar.find((x) => x.id === id);
    if (!p) return;
    ayarlariKaydet(p.ayarlar);
    widgetGuncelle();
    router.navigate('/program');
  }

  function sil(id: string) {
    Alert.alert('Program silinsin mi?', 'Kayıtlı program listeden kaldırılır. Konu işaretlerin silinmez.', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => setProgramlar(uygulamaVerisiGuncelle((v) => { v.programlar = v.programlar.filter((p) => p.id !== id); }).programlar),
      },
    ]);
  }

  return (
    <Ekran>
      <Kart>
        <Baslik>Şu anki programı kaydet</Baslik>
        {simdiki ? (
          <>
            <Text style={ortakStil.soluk}>
              {sinavBul(simdiki.sinavId).ad} · günde {sureYazi(Math.floor(simdiki.gunlukSaat * 60))}, haftada{' '}
              {simdiki.haftalikGun} gün
            </Text>
            <TextInput
              value={ad}
              onChangeText={setAd}
              placeholder="Program adı (isteğe bağlı)"
              accessibilityLabel="Program adı"
              style={stil.girdi}
            />
            <Buton yazi="Kaydet" onPress={kaydet} />
          </>
        ) : (
          <Text style={ortakStil.yazi}>Önce Program sekmesinde bir program oluştur.</Text>
        )}
      </Kart>
      {mesaj && <Not>{mesaj}</Not>}

      <Baslik>Kayıtlı programlar</Baslik>
      {programlar.length === 0 && <Text style={ortakStil.soluk}>Henüz kayıtlı program yok.</Text>}
      {programlar.map((p) => (
        <Kart key={p.id}>
          <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{p.ad}</Text>
          <Text style={ortakStil.soluk}>
            {sinavBul(p.ayarlar.sinavId).ad} · sınav {tarihYazi(p.ayarlar.sinavTarihi)} · günde{' '}
            {sureYazi(Math.floor(p.ayarlar.gunlukSaat * 60))}, haftada {p.ayarlar.haftalikGun} gün
          </Text>
          <View style={stil.dugmeler}>
            <View style={{ flex: 1 }}>
              <Buton yazi="Bu programa geç" onPress={() => kullan(p.id)} />
            </View>
            <Pressable onPress={() => sil(p.id)} accessibilityRole="button" style={stil.sil}>
              <Text style={{ color: R.hata, fontWeight: '600' }}>Sil</Text>
            </Pressable>
          </View>
        </Kart>
      ))}
    </Ekran>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  girdi: {
    borderWidth: 1,
    borderColor: R.secimCizgi,
    borderRadius: 8,
    paddingHorizontal: Bosluk.m,
    paddingVertical: 10,
    fontSize: 16,
    color: R.yazi,
    backgroundColor: R.kart,
    minHeight: 48,
  },
  dugmeler: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.m },
  sil: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
}));
