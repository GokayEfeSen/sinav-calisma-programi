// Android: uygulama açıkken geri sayım widget'ını hemen günceller.
// (Uygulama kapalıyken Android kendisi en az 30 dakikada bir günceller, bkz. widget/androidGorevi.tsx.)
import { requestWidgetUpdate } from 'react-native-android-widget';

import { GeriSayimAndroid } from '@/widget/GeriSayimAndroid';
import { widgetVerisi } from '@/widget/veri';

export function widgetGuncelle() {
  requestWidgetUpdate({
    widgetName: 'GeriSayim',
    renderWidget: () => <GeriSayimAndroid veri={widgetVerisi()} />,
    widgetNotFound: () => {},
  }).catch(() => {});
}
