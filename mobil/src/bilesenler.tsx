// Ekranlarda tekrar tekrar kullanılan küçük parçalar (kart, buton, seçim düğmeleri, ilerleme çubuğu...).
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Bosluk, Yaricap, stilOlustur, useRenk } from '@/tema';

export function Ekran({ children }: { children: ReactNode }) {
  const R = useRenk();
  const stil = useOrtakStil();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: R.zemin }}
      contentContainerStyle={stil.ekran}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Kart({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const stil = useOrtakStil();
  return <View style={[stil.kart, style]}>{children}</View>;
}

export function Baslik({ children }: { children: ReactNode }) {
  const stil = useOrtakStil();
  return (
    <Text style={stil.baslik} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Yazi({ children, soluk, kalin }: { children: ReactNode; soluk?: boolean; kalin?: boolean }) {
  const stil = useOrtakStil();
  return (
    <Text style={[stil.yazi, soluk && stil.soluk, kalin && { fontWeight: '700' }]}>{children}</Text>
  );
}

export function Not({ children, hata }: { children: ReactNode; hata?: boolean }) {
  const R = useRenk();
  const stil = useOrtakStil();
  return (
    <View style={[stil.not, hata && stil.hataNot]} accessibilityRole={hata ? 'alert' : undefined}>
      <Text style={[stil.yazi, hata && { color: R.hata, fontWeight: '600' }]}>{children}</Text>
    </View>
  );
}

export function Buton({
  yazi,
  onPress,
  ikincil,
}: {
  yazi: string;
  onPress: () => void;
  ikincil?: boolean;
}) {
  const R = useRenk();
  const stil = useOrtakStil();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [stil.buton, ikincil && stil.butonIkincil, pressed && { opacity: 0.8 }]}>
      <Text style={[stil.butonYazi, ikincil && { color: R.ana }]}>{yazi}</Text>
    </Pressable>
  );
}

/** Yan yana seçenek düğmeleri (radyo düğmesi gibi çalışır). */
export function Secim<T extends string | number>({
  secenekler,
  deger,
  degisti,
  etiket,
}: {
  secenekler: [T, string][];
  deger: T;
  degisti: (yeni: T) => void;
  etiket: string;
}) {
  const R = useRenk();
  const stil = useOrtakStil();
  return (
    <View style={stil.secimSatir} accessibilityRole="radiogroup" accessibilityLabel={etiket}>
      {secenekler.map(([d, yazi]) => {
        const secili = d === deger;
        return (
          <Pressable
            key={String(d)}
            onPress={() => degisti(d)}
            accessibilityRole="radio"
            accessibilityState={{ checked: secili }}
            accessibilityLabel={`${etiket}: ${yazi}`}
            style={[stil.secim, secili && stil.secimSecili]}>
            <Text style={[stil.secimYazi, secili && { color: R.anaYazi }]}>{yazi}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function IlerlemeCubugu({ yuzde }: { yuzde: number }) {
  const stil = useOrtakStil();
  return (
    <View
      style={stil.cubuk}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: yuzde }}>
      <View style={[stil.cubukDolu, { width: `${Math.max(0, Math.min(100, yuzde))}%` }]} />
    </View>
  );
}

/** Geri sayım kutuları: gün / hafta / (varsa) çalışma saati. */
export function GeriSayim({ gun, calismaDakika }: { gun: number; calismaDakika?: number }) {
  const stil = useOrtakStil();
  if (Number.isNaN(gun)) return null;
  if (gun <= 0) {
    return <Yazi kalin>{gun === 0 ? 'Sınav bugün. Başarılar!' : 'Bu sınavın tarihi geçti.'}</Yazi>;
  }
  const kutular: [number, string][] = [
    [gun, 'gün kaldı'],
    [Math.floor(gun / 7), 'hafta'],
  ];
  if (calismaDakika !== undefined) kutular.push([Math.round(calismaDakika / 60), 'saat çalışma']);
  return (
    <View style={stil.sayac}>
      {kutular.map(([sayi, yazi]) => (
        <View key={yazi} style={stil.sayacKutu} accessible accessibilityLabel={`${sayi} ${yazi}`}>
          <Text style={stil.sayacSayi}>{sayi}</Text>
          <Text style={stil.soluk}>{yazi}</Text>
        </View>
      ))}
    </View>
  );
}

const CUBUK_BOYU = 130; // en yüksek çubuğun boyu (piksel)

/** Basit çubuk grafik (ek kütüphane kullanmadan). */
export function CubukGrafik({
  degerler,
  aciklama,
}: {
  degerler: { etiket: string; deger: number }[];
  aciklama: string;
}) {
  const stil = useOrtakStil();
  const enBuyuk = Math.max(1, ...degerler.map((d) => d.deger));
  return (
    <View style={stil.grafik} accessible accessibilityLabel={`${aciklama}: ${degerler.map((d) => `${d.etiket} ${Math.round(d.deger)}`).join(', ')}`}>
      {degerler.map((d, i) => (
        <View key={i} style={stil.cubukKap}>
          <Text style={stil.cubukDeger}>{Math.round(d.deger)}</Text>
          <View style={[stil.grafikCubuk, { height: Math.max(3, (Math.max(0, d.deger) / enBuyuk) * CUBUK_BOYU) }]} />
          <Text style={stil.cubukEtiket} numberOfLines={1}>
            {d.etiket}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Ortak stiller (temaya göre). Bileşende: const ortakStil = useOrtakStil(); */
export const useOrtakStil = stilOlustur((R) => StyleSheet.create({
  ekran: { padding: Bosluk.l, gap: Bosluk.l, paddingBottom: 48 },
  kart: {
    backgroundColor: R.kart,
    borderWidth: 1,
    borderColor: R.cizgi,
    borderRadius: Yaricap,
    padding: Bosluk.l,
    gap: Bosluk.m,
  },
  baslik: { fontSize: 19, fontWeight: '700', color: R.yazi },
  yazi: { fontSize: 16, color: R.yazi, lineHeight: 22 },
  soluk: { fontSize: 14, color: R.soluk },
  not: {
    backgroundColor: R.uyariZemin,
    borderLeftWidth: 4,
    borderLeftColor: R.uyariCizgi,
    padding: Bosluk.m,
    borderRadius: 6,
  },
  hataNot: { backgroundColor: R.hataZemin, borderLeftColor: R.hata },
  buton: {
    backgroundColor: R.ana,
    borderWidth: 1,
    borderColor: R.ana,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: Bosluk.l,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  butonIkincil: { backgroundColor: R.kart },
  butonYazi: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secimSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: Bosluk.s },
  secim: {
    borderWidth: 1,
    borderColor: R.secimCizgi,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: R.kart,
  },
  secimSecili: { backgroundColor: R.ana, borderColor: R.ana },
  secimYazi: { fontSize: 15, color: R.yazi, fontWeight: '600' },
  cubuk: { height: 10, borderRadius: 5, backgroundColor: R.cizgi, overflow: 'hidden' },
  cubukDolu: { height: '100%', backgroundColor: R.basari },
  sayac: { flexDirection: 'row', gap: Bosluk.s },
  sayacKutu: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: R.anaAcik,
    borderRadius: 8,
    paddingVertical: Bosluk.m,
  },
  sayacSayi: { fontSize: 26, fontWeight: '800', color: R.ana },

  grafik: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  cubukKap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  grafikCubuk: { width: '70%', backgroundColor: R.ana, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  cubukDeger: { fontSize: 12, color: R.yazi, fontWeight: '700', marginBottom: 2 },
  cubukEtiket: { fontSize: 10, color: R.soluk, marginTop: 4 },
}));
