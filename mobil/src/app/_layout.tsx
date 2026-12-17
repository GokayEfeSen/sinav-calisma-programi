// Uygulamanın iskeleti: alttaki sekmeler (Program, Konular, Premium, Hakkında).
// En üstteki satır önemli: web sitesindeki depolama.js "localStorage" kullanır. Telefonda
// tarayıcı olmadığı için expo-sqlite aynı adlı küçük bir depo kurar; veriler telefonun içinde kalır.
import 'expo-sqlite/localStorage/install';

import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { Renk } from '@/tema';

type IkonAdi = ComponentProps<typeof Ionicons>['name'];

function ikon(ad: IkonAdi) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={ad} color={color as string} size={size} />
  );
}

export default function Duzen() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Renk.ana,
          tabBarInactiveTintColor: Renk.soluk,
          headerStyle: { backgroundColor: Renk.kart },
          headerTitleStyle: { color: Renk.yazi, fontWeight: '700' },
          sceneStyle: { backgroundColor: Renk.zemin },
        }}>
        <Tabs.Screen name="index" options={{ title: 'Programım', tabBarLabel: 'Program', tabBarIcon: ikon('calendar-outline') }} />
        <Tabs.Screen name="konular" options={{ title: 'Konu takibi', tabBarLabel: 'Konular', tabBarIcon: ikon('checkbox-outline') }} />
        <Tabs.Screen name="premium" options={{ title: 'Premium', tabBarIcon: ikon('star-outline') }} />
        <Tabs.Screen name="hakkinda" options={{ title: 'Hakkında', tabBarIcon: ikon('information-circle-outline') }} />
      </Tabs>
    </>
  );
}
