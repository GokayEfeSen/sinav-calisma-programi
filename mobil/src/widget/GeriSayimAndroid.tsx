// Android ana ekran widget'ı (react-native-android-widget). Sınava kalan günü gösterir.
// Dokununca uygulama açılır.
import { FlexWidget, TextWidget } from 'react-native-android-widget';

import { gunYazisi, type WidgetVerisi } from '@/widget/veri';

export function GeriSayimAndroid({ veri }: { veri: WidgetVerisi | null }) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#1d5fbf',
        borderRadius: 20,
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexGap: 2,
      }}>
      {veri ? (
        <>
          <TextWidget text={veri.sinav} style={{ fontSize: 14, color: '#dbe7fb', fontWeight: '600' }} />
          {veri.gun > 0 && <TextWidget text={String(veri.gun)} style={{ fontSize: 44, color: '#ffffff', fontWeight: '800' }} />}
          <TextWidget text={gunYazisi(veri.gun)} style={{ fontSize: 15, color: '#ffffff', fontWeight: '700' }} />
          <TextWidget text={veri.tarih} style={{ fontSize: 12, color: '#dbe7fb' }} />
        </>
      ) : (
        <>
          <TextWidget text="Program Defteri" style={{ fontSize: 15, color: '#ffffff', fontWeight: '700' }} />
          <TextWidget text="Geri sayım için programını oluştur." style={{ fontSize: 12, color: '#dbe7fb', textAlign: 'center' }} />
        </>
      )}
    </FlexWidget>
  );
}
