// Android, widget'ı eklerken ve en az 30 dakikada bir güncellemek istediğinde bu fonksiyonu
// arka planda çalıştırır. Kalan gün her seferinde kayıtlı programdan yeniden hesaplanır.
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { GeriSayimAndroid } from '@/widget/GeriSayimAndroid';
import { widgetVerisi } from '@/widget/veri';

export async function androidWidgetGorevi(props: WidgetTaskHandlerProps) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      props.renderWidget(<GeriSayimAndroid veri={widgetVerisi()} />);
      break;
    default:
      break;
  }
}
