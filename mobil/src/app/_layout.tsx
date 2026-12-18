// Uygulamanın en dış iskeleti.
// En üstteki satır önemli: web sitesindeki depolama.js "localStorage" kullanır. Telefonda
// tarayıcı olmadığı için expo-sqlite aynı adlı küçük bir depo kurar; veriler telefonun içinde kalır.
import 'expo-sqlite/localStorage/install';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { PremiumSaglayici } from '@/premium/PremiumSaglayici';
import { Renk } from '@/tema';

export default function KokDuzen() {
  return (
    <PremiumSaglayici>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Renk.kart },
          headerTitleStyle: { color: Renk.yazi, fontWeight: '700' },
          headerTintColor: Renk.ana,
          headerBackTitle: 'Geri',
          contentStyle: { backgroundColor: Renk.zemin },
        }}>
        <Stack.Screen name="(sekmeler)" options={{ headerShown: false }} />
        <Stack.Screen name="denemeler" options={{ title: 'Deneme netlerim' }} />
        <Stack.Screen name="istatistik" options={{ title: 'İstatistik' }} />
        <Stack.Screen name="hatirlatma" options={{ title: 'Hatırlatma' }} />
        <Stack.Screen name="programlar" options={{ title: 'Programlarım' }} />
      </Stack>
    </PremiumSaglayici>
  );
}
