// Uygulamanın en dış iskeleti.
// En üstteki satır önemli: web sitesindeki depolama.js "localStorage" kullanır. Telefonda
// tarayıcı olmadığı için expo-sqlite aynı adlı küçük bir depo kurar; veriler telefonun içinde kalır.
import 'expo-sqlite/localStorage/install';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';

import { PremiumSaglayici } from '@/premium/PremiumSaglayici';
import { TemaSaglayici, useTema } from '@/tema';

export default function KokDuzen() {
  return (
    <TemaSaglayici>
      <PremiumSaglayici>
        <Gezinme />
      </PremiumSaglayici>
    </TemaSaglayici>
  );
}

function Gezinme() {
  const { R, koyu } = useTema();
  // Gezinme kütüphanesinin kendi renkleri de temaya uysun (geçişlerde beyaz parlama olmasın).
  const gezinmeTemasi = useMemo(() => {
    const temel = koyu ? DarkTheme : DefaultTheme;
    return {
      ...temel,
      colors: { ...temel.colors, primary: R.ana, background: R.zemin, card: R.kart, text: R.yazi, border: R.cizgi },
    };
  }, [R, koyu]);

  return (
    <ThemeProvider value={gezinmeTemasi}>
      <StatusBar style={koyu ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: R.kart },
          headerTitleStyle: { color: R.yazi, fontWeight: '700' },
          headerTintColor: R.ana,
          headerBackTitle: 'Geri',
          contentStyle: { backgroundColor: R.zemin },
        }}>
        <Stack.Screen name="(sekmeler)" options={{ headerShown: false }} />
        <Stack.Screen name="odak" options={{ title: 'Odaklan' }} />
        <Stack.Screen name="denemeler" options={{ title: 'Deneme netlerim' }} />
        <Stack.Screen name="istatistik" options={{ title: 'İstatistik' }} />
        <Stack.Screen name="hatirlatma" options={{ title: 'Hatırlatma' }} />
        <Stack.Screen name="programlar" options={{ title: 'Programlarım' }} />
      </Stack>
    </ThemeProvider>
  );
}
