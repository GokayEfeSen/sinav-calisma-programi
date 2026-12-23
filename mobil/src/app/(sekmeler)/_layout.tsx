// Alttaki sekmeler: Bugün, Program, Konular, Premium, Hakkında.
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { PREMIUM_SATISI_ACIK } from '@/premium/ayarlar';
import { useRenk } from '@/tema';

type IkonAdi = ComponentProps<typeof Ionicons>['name'];

function ikon(ad: IkonAdi) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={ad} color={color as string} size={size} />
  );
}

export default function SekmeDuzeni() {
  const R = useRenk();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: R.ana,
        tabBarInactiveTintColor: R.soluk,
        headerStyle: { backgroundColor: R.kart },
        headerTitleStyle: { color: R.yazi, fontWeight: '700' },
        sceneStyle: { backgroundColor: R.zemin },
        tabBarStyle: { backgroundColor: R.kart, borderTopColor: R.cizgi },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Bugün', tabBarIcon: ikon('today-outline') }} />
      <Tabs.Screen name="program" options={{ title: 'Programım', tabBarLabel: 'Program', tabBarIcon: ikon('calendar-outline') }} />
      <Tabs.Screen name="konular" options={{ title: 'Konu takibi', tabBarLabel: 'Konular', tabBarIcon: ikon('checkbox-outline') }} />
      <Tabs.Screen
        name="premium"
        options={{ title: 'Premium', tabBarIcon: ikon('star-outline'), href: PREMIUM_SATISI_ACIK ? undefined : null }}
      />
      <Tabs.Screen name="hakkinda" options={{ title: 'Hakkında', tabBarIcon: ikon('information-circle-outline') }} />
    </Tabs>
  );
}
