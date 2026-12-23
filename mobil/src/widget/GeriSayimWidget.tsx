// iOS ana ekran widget'ı (expo-widgets, SwiftUI). Sınava kalan günü gösterir.
// KURAL: 'widget' işaretli fonksiyon ayrı bir ortamda çalışır; dışarıdaki değişkenlere ve
// fonksiyonlara erişemez, her şey props ile gelir. Renkler bu yüzden fonksiyonun içinde yazılı.
import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type GeriSayimProps = { gun: number; sinav: string; tarih: string; altYazi: string };

const GeriSayim = (p: GeriSayimProps, env: WidgetEnvironment) => {
  'widget';
  const koyu = env.colorScheme === 'dark';
  const ana = koyu ? '#6ea8fe' : '#1d5fbf';
  const zemin = koyu ? '#1a1e24' : '#ffffff';
  const soluk = koyu ? '#a3acb7' : '#59636e';

  if (!p.sinav) {
    return (
      <VStack spacing={4} modifiers={[containerBackground(zemin, 'widget'), widgetURL('programdefteri://program')]}>
        <Text modifiers={[font({ size: 15, weight: 'bold' }), foregroundStyle(ana)]}>Program Defteri</Text>
        <Text modifiers={[font({ size: 13 }), foregroundStyle(soluk)]}>Geri sayım için programını oluştur.</Text>
      </VStack>
    );
  }
  return (
    <VStack spacing={2} modifiers={[containerBackground(zemin, 'widget'), widgetURL('programdefteri://')]}>
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(soluk)]}>{p.sinav}</Text>
      {p.gun > 0 && (
        <Text modifiers={[font({ size: 46, weight: 'heavy', design: 'rounded' }), foregroundStyle(ana)]}>
          {String(p.gun)}
        </Text>
      )}
      <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(ana)]}>{p.altYazi}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(soluk)]}>{p.tarih}</Text>
    </VStack>
  );
};

export default createWidget<GeriSayimProps>('GeriSayim', GeriSayim, { gun: 0, sinav: '', tarih: '', altYazi: '' });
