// Ekranlarda tekrar tekrar kullanılan küçük parçalar (kart, buton, seçim düğmeleri, ilerleme çubuğu...).
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Bosluk, Renk, Yaricap } from '@/tema';

export function Ekran({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Renk.zemin }}
      contentContainerStyle={stil.ekran}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Kart({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[stil.kart, style]}>{children}</View>;
}

export function Baslik({ children }: { children: ReactNode }) {
  return (
    <Text style={stil.baslik} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Yazi({ children, soluk, kalin }: { children: ReactNode; soluk?: boolean; kalin?: boolean }) {
  return (
    <Text style={[stil.yazi, soluk && stil.soluk, kalin && { fontWeight: '700' }]}>{children}</Text>
  );
}

export function Not({ children, hata }: { children: ReactNode; hata?: boolean }) {
  return (
    <View style={[stil.not, hata && stil.hataNot]} accessibilityRole={hata ? 'alert' : undefined}>
      <Text style={[stil.yazi, hata && { color: Renk.hata, fontWeight: '600' }]}>{children}</Text>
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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [stil.buton, ikincil && stil.butonIkincil, pressed && { opacity: 0.8 }]}>
      <Text style={[stil.butonYazi, ikincil && { color: Renk.ana }]}>{yazi}</Text>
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
            <Text style={[stil.secimYazi, secili && { color: '#fff' }]}>{yazi}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function IlerlemeCubugu({ yuzde }: { yuzde: number }) {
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

export const stil = StyleSheet.create({
  ekran: { padding: Bosluk.l, gap: Bosluk.l, paddingBottom: 48 },
  kart: {
    backgroundColor: Renk.kart,
    borderWidth: 1,
    borderColor: Renk.cizgi,
    borderRadius: Yaricap,
    padding: Bosluk.l,
    gap: Bosluk.m,
  },
  baslik: { fontSize: 19, fontWeight: '700', color: Renk.yazi },
  yazi: { fontSize: 16, color: Renk.yazi, lineHeight: 22 },
  soluk: { fontSize: 14, color: Renk.soluk },
  not: {
    backgroundColor: Renk.uyariZemin,
    borderLeftWidth: 4,
    borderLeftColor: Renk.uyariCizgi,
    padding: Bosluk.m,
    borderRadius: 6,
  },
  hataNot: { backgroundColor: Renk.hataZemin, borderLeftColor: Renk.hata },
  buton: {
    backgroundColor: Renk.ana,
    borderWidth: 1,
    borderColor: Renk.ana,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: Bosluk.l,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  butonIkincil: { backgroundColor: '#fff' },
  butonYazi: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secimSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: Bosluk.s },
  secim: {
    borderWidth: 1,
    borderColor: '#8c959f',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  secimSecili: { backgroundColor: Renk.ana, borderColor: Renk.ana },
  secimYazi: { fontSize: 15, color: Renk.yazi, fontWeight: '600' },
  cubuk: { height: 10, borderRadius: 5, backgroundColor: Renk.cizgi, overflow: 'hidden' },
  cubukDolu: { height: '100%', backgroundColor: Renk.basari },
  sayac: { flexDirection: 'row', gap: Bosluk.s },
  sayacKutu: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Renk.anaAcik,
    borderRadius: 8,
    paddingVertical: Bosluk.m,
  },
  sayacSayi: { fontSize: 26, fontWeight: '800', color: Renk.ana },
});
