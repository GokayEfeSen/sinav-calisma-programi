// Premium ekranlarını saran parça: premium yoksa ekran yerine kısa bir açıklama gösterir.
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

import { Baslik, Buton, Ekran, Kart, stil } from '@/bilesenler';
import { usePremium } from './PremiumSaglayici';

export function PremiumGerekli({ children }: { children: ReactNode }) {
  const { premium } = usePremium();
  if (premium) return <>{children}</>;
  return (
    <Ekran>
      <Kart>
        <Baslik>Bu bir premium özellik</Baslik>
        <Text style={stil.yazi}>Premium sekmesinden ayrıntılara bakabilirsin.</Text>
        <Buton yazi="Premium'a git" onPress={() => router.replace('/premium')} />
      </Kart>
    </Ekran>
  );
}
