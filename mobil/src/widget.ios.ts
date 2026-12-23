// iOS: geri sayım widget'ını günceller. Önümüzdeki 60 günün değerleri baştan verilir;
// böylece uygulama açılmasa da sayı her gece kendiliğinden azalır.
import GeriSayimWidget from '@/widget/GeriSayimWidget';
import { gunYazisi, gunlukDegerler, widgetVerisi } from '@/widget/veri';

export function widgetGuncelle() {
  try {
    const v = widgetVerisi();
    if (!v) {
      GeriSayimWidget.updateSnapshot({ gun: 0, sinav: '', tarih: '', altYazi: '' });
      return;
    }
    GeriSayimWidget.updateTimeline(
      gunlukDegerler().map(({ an, gun }) => ({
        date: an,
        props: { gun, sinav: v.sinav, tarih: v.tarih, altYazi: gunYazisi(gun) },
      })),
    );
  } catch {
    // widget eklenmemişse ya da sistem izin vermezse uygulama etkilenmesin
  }
}
