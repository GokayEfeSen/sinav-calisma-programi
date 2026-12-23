// PREMIUM: Ayrıntılı istatistik. Odak süreleri, ders ders konu ilerlemesi, programdaki süre payı ve deneme netleri.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Baslik, CubukGrafik, Ekran, IlerlemeCubugu, Kart, Secim, useOrtakStil } from '@/bilesenler';
import {
  KISA_AD,
  SINAV_LISTESI,
  bitenKonular,
  bugunMetni,
  konuAnahtari,
  programOlustur,
  seciliSinav,
  sinavBul,
  sureYazi,
  veriOku,
} from '@/ortak';
import { PremiumGerekli } from '@/premium/PremiumGerekli';
import { Bosluk, stilOlustur, useRenk } from '@/tema';
import { net, uygulamaVerisiOku } from '@/uygulamaVerisi';

export default function IstatistikEkrani() {
  return (
    <PremiumGerekli>
      <Istatistik />
    </PremiumGerekli>
  );
}

function Istatistik() {
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const [sinavId, setSinavId] = useState(() => seciliSinav().id);
  const [yenile, setYenile] = useState(0);
  useFocusEffect(useCallback(() => setYenile((x) => x + 1), []));

  const sinav = sinavBul(sinavId);
  const biten = bitenKonular(sinav.id);
  const goturu = sinav.yanlisGoturu ?? 4;
  const denemeler = uygulamaVerisiOku()
    .denemeler.filter((d) => d.sinavId === sinav.id)
    .sort((a, b) => a.tarih.localeCompare(b.tarih));

  // Kayıtlı program bu sınav içinse, kalan programda her derse ne kadar süre ayrıldığını hesapla.
  const ayarlar = veriOku().ayarlar;
  const plan = ayarlar && ayarlar.sinavId === sinav.id ? programOlustur({ ...ayarlar, sinav, baslangic: bugunMetni() }) : null;
  const dersDakika = plan && plan.durum === 'tamam' ? plan.ozet.dersDakikalari : null;
  const toplamDersDakika = dersDakika
    ? sinav.dersler.reduce((t, d) => t + (dersDakika[d.id] ?? 0), 0)
    : 0;

  const toplamKonu = sinav.dersler.reduce((t, d) => t + d.konular.length, 0);
  const bitenSayi = sinav.dersler.reduce((t, d) => t + d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length, 0);

  // Odak süreleri: son 7 gün ve ders ders toplam (tüm zamanlar).
  const uv = uygulamaVerisiOku();
  const son7 = sonGunler(7).map((t) => ({
    etiket: GUN_KISA[new Date(`${t}T12:00:00`).getDay()],
    deger: uv.gunler[t]?.odakDakika ?? 0,
  }));
  const haftaOdak = son7.reduce((t, g) => t + g.deger, 0);
  const dersOdak = new Map<string, number>();
  for (const o of uv.odaklar) dersOdak.set(o.ders, (dersOdak.get(o.ders) ?? 0) + o.dakika);
  const dersOdakListesi = [...dersOdak.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <Ekran key={yenile}>
      <Kart>
        <Baslik>Odak süresi (son 7 gün)</Baslik>
        <Text style={ortakStil.soluk}>Toplam {sureYazi(haftaOdak)} · günlük ortalama {sureYazi(Math.round(haftaOdak / 7))}</Text>
        <CubukGrafik aciklama="Son 7 günün odak dakikaları" degerler={son7} />
        <Text style={ortakStil.soluk}>Çubukların üstündeki sayılar dakikadır.</Text>
        {dersOdakListesi.length > 0 && <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>En çok odaklandığın dersler</Text>}
        {dersOdakListesi.map(([ders, dk]) => (
          <Satir key={ders} sol={ders} sag={sureYazi(dk)} />
        ))}
      </Kart>

      <Secim
        etiket="Sınav"
        secenekler={SINAV_LISTESI.map((s) => [s.id, KISA_AD[s.id] ?? s.id] as [string, string])}
        deger={sinavId}
        degisti={setSinavId}
      />

      <Kart>
        <Baslik>Genel durum</Baslik>
        <View style={stil.kutular}>
          <Kutu sayi={`%${toplamKonu ? Math.round((bitenSayi / toplamKonu) * 100) : 0}`} yazi="konu bitti" />
          <Kutu sayi={String(denemeler.length)} yazi="deneme" />
          <Kutu
            sayi={denemeler.length ? String(ortalama(denemeler.map((d) => Object.values(d.dersler).reduce((s, x) => s + net(x.dogru, x.yanlis, goturu), 0)))) : '–'}
            yazi="ortalama net"
          />
        </View>
      </Kart>

      {sinav.dersler.map((d) => {
        const dersBiten = d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length;
        const yuzde = Math.round((dersBiten / d.konular.length) * 100);
        const netler = denemeler.map((x) => x.dersler[d.id]).filter(Boolean).map((x) => net(x.dogru, x.yanlis, goturu));
        const dk = dersDakika?.[d.id] ?? 0;
        return (
          <Kart key={d.id}>
            <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>{d.ad}</Text>
            <Satir sol="Konu ilerlemesi" sag={`${dersBiten}/${d.konular.length} · %${yuzde}`} />
            <IlerlemeCubugu yuzde={yuzde} />
            {dersDakika && (
              <Satir
                sol="Kalan programdaki süre"
                sag={`${sureYazi(dk)} · %${toplamDersDakika ? Math.round((dk / toplamDersDakika) * 100) : 0}`}
              />
            )}
            {netler.length > 0 && (
              <Satir
                sol={`Net (${d.soruSayisi} soru)`}
                sag={`son ${netler[netler.length - 1]} · ort. ${ortalama(netler)} · en iyi ${Math.max(...netler)}`}
              />
            )}
          </Kart>
        );
      })}
      {!dersDakika && (
        <Text style={ortakStil.soluk}>Süre payını görmek için Program sekmesinde bu sınav için program oluştur.</Text>
      )}
    </Ekran>
  );
}

const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

/** Bugün dahil son `n` günün 'YYYY-MM-DD' listesi (eskiden yeniye). */
function sonGunler(n: number) {
  const [y, a, g] = bugunMetni().split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const t = new Date(y, a - 1, g - (n - 1 - i));
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  });
}

function ortalama(dizi: number[]) {
  return dizi.length ? Math.round((dizi.reduce((a, b) => a + b, 0) / dizi.length) * 10) / 10 : 0;
}

function Kutu({ sayi, yazi }: { sayi: string; yazi: string }) {
  const stil = useStil();
  const ortakStil = useOrtakStil();
  return (
    <View style={stil.kutu} accessible accessibilityLabel={`${sayi} ${yazi}`}>
      <Text style={stil.kutuSayi}>{sayi}</Text>
      <Text style={ortakStil.soluk}>{yazi}</Text>
    </View>
  );
}

function Satir({ sol, sag }: { sol: string; sag: string }) {
  const stil = useStil();
  const ortakStil = useOrtakStil();
  return (
    <View style={stil.satir}>
      <Text style={[ortakStil.soluk, { flex: 1 }]}>{sol}</Text>
      <Text style={[ortakStil.yazi, { fontSize: 14 }]}>{sag}</Text>
    </View>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  kutular: { flexDirection: 'row', gap: Bosluk.s },
  kutu: { flex: 1, alignItems: 'center', backgroundColor: R.anaAcik, borderRadius: 8, paddingVertical: Bosluk.m },
  kutuSayi: { fontSize: 24, fontWeight: '800', color: R.ana },
  satir: { flexDirection: 'row', gap: Bosluk.m, alignItems: 'center' },
}));
