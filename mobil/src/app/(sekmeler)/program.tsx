// "Program" sekmesi: kayıtlı ayar yoksa formu gösterir; varsa geri sayımı ve haftalık programı.
// Program her açılışta BUGÜNDEN itibaren yeniden hesaplanır (web sitesiyle aynı davranış).
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Baslik, Buton, Ekran, GeriSayim, Kart, Not, Secim, Yazi, useOrtakStil } from '@/bilesenler';
import {
  SINAVLAR,
  SON_GUNCELLEME,
  ZORLUK_SECENEKLERI,
  ayarlariKaydet,
  bugunMetni,
  kalanGun,
  programOlustur,
  sureYazi,
  tarihYazi,
  veriOku,
  type Ayarlar,
  type Zorluk,
} from '@/ortak';
import { Bosluk, stilOlustur, useRenk } from '@/tema';
import { widgetGuncelle } from '@/widget';

type Sinav = (typeof SINAVLAR)[keyof typeof SINAVLAR];
const SINAV_LISTESI = Object.values(SINAVLAR) as Sinav[];

function varsayilanAyarlar(sinav: Sinav): Ayarlar {
  return { sinavId: sinav.id, sinavTarihi: sinav.tarih, gunlukSaat: 3, haftalikGun: 6, zorluklar: {} };
}

export default function ProgramEkrani() {
  const [kayit, setKayit] = useState<Ayarlar | null>(null);
  const [duzenle, setDuzenle] = useState(false);

  // Sekmeye her dönüldüğünde kaydı yeniden oku (başka sekmede değişmiş olabilir).
  useFocusEffect(
    useCallback(() => {
      const a = veriOku().ayarlar;
      setKayit(a && a.sinavId in SINAVLAR ? a : null);
    }, []),
  );

  if (!kayit || duzenle) {
    return (
      <ProgramFormu
        baslangic={kayit}
        iptal={kayit ? () => setDuzenle(false) : undefined}
        kaydedildi={(a) => {
          setKayit(a);
          setDuzenle(false);
        }}
      />
    );
  }
  return <ProgramGorunumu ayarlar={kayit} duzenle={() => setDuzenle(true)} />;
}

// ---------------------------------------------------------------- Form

function ProgramFormu({
  baslangic,
  kaydedildi,
  iptal,
}: {
  baslangic: Ayarlar | null;
  kaydedildi: (a: Ayarlar) => void;
  iptal?: () => void;
}) {
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const [a, setA] = useState<Ayarlar>(baslangic ?? varsayilanAyarlar(SINAV_LISTESI[0]));
  const [saatMetni, setSaatMetni] = useState(String(a.gunlukSaat).replace('.', ','));
  const [hata, setHata] = useState<string | null>(null);
  const sinav = SINAVLAR[a.sinavId as keyof typeof SINAVLAR] as Sinav;

  function sinavSec(id: string) {
    const s = SINAVLAR[id as keyof typeof SINAVLAR] as Sinav;
    setA({ ...a, sinavId: s.id, sinavTarihi: s.tarih, zorluklar: {} });
  }

  function olustur() {
    const ayarlar: Ayarlar = { ...a, gunlukSaat: Number(saatMetni.replace(',', '.')) };
    const plan = programOlustur({ ...ayarlar, sinav, baslangic: bugunMetni() });
    if (plan.durum !== 'tamam') {
      setHata(plan.mesaj);
      return;
    }
    setHata(null);
    ayarlariKaydet(ayarlar);
    widgetGuncelle();
    kaydedildi(ayarlar);
  }

  return (
    <Ekran>
      <Kart>
        <Baslik>Hangi sınava hazırlanıyorsun?</Baslik>
        <View style={{ gap: Bosluk.s }}>
          {SINAV_LISTESI.map((s) => {
            const secili = s.id === a.sinavId;
            return (
              <Pressable
                key={s.id}
                onPress={() => sinavSec(s.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: secili }}
                style={[stil.sinavSatir, secili && stil.sinavSecili]}>
                <View style={[stil.radyo, secili && stil.radyoSecili]} />
                <Text style={ortakStil.yazi}>{s.ad}</Text>
              </Pressable>
            );
          })}
        </View>
      </Kart>

      <Kart>
        <Baslik>Sınav tarihi</Baslik>
        <TextInput
          value={a.sinavTarihi}
          onChangeText={(t) => setA({ ...a, sinavTarihi: t.trim() })}
          placeholder="YYYY-AA-GG"
          accessibilityLabel="Sınav tarihi, yıl-ay-gün biçiminde"
          autoCorrect={false}
          keyboardType="numbers-and-punctuation"
          style={stil.girdi}
        />
        <Text style={ortakStil.soluk}>
          {sinav.tarihDogrulandi
            ? `${sinav.tarihYili} sınav tarihi (${tarihYazi(sinav.tarih)}), kaynak: ${sinav.tarihKaynak}. İstersen değiştirebilirsin.`
            : 'Tarih henüz açıklanmadı, tahmini. Kesin tarih açıklanınca güncellenecek.'}
        </Text>
      </Kart>

      <Kart>
        <Baslik>Ne kadar çalışabilirsin?</Baslik>
        <Yazi>Günde kaç saat?</Yazi>
        <TextInput
          value={saatMetni}
          onChangeText={setSaatMetni}
          keyboardType="decimal-pad"
          accessibilityLabel="Günde kaç saat çalışacaksın"
          style={[stil.girdi, { width: 110 }]}
        />
        <Yazi>Haftada kaç gün?</Yazi>
        <Secim
          etiket="Haftada kaç gün"
          secenekler={[1, 2, 3, 4, 5, 6, 7].map((g) => [g, String(g)] as [number, string])}
          deger={a.haftalikGun}
          degisti={(g) => setA({ ...a, haftalikGun: g })}
        />
      </Kart>

      <Kart>
        <Baslik>Derslerde durumun</Baslik>
        <Text style={ortakStil.soluk}>Zayıf olduğun derslere daha çok süre ayrılır.</Text>
        {sinav.dersler.map((d) => (
          <View key={d.id} style={{ gap: Bosluk.s }}>
            <Yazi kalin>
              {d.ad} <Text style={ortakStil.soluk}>({d.soruSayisi} soru)</Text>
            </Yazi>
            <Secim<Zorluk>
              etiket={d.ad}
              secenekler={ZORLUK_SECENEKLERI}
              deger={a.zorluklar[d.id] ?? 'orta'}
              degisti={(z) => setA({ ...a, zorluklar: { ...a.zorluklar, [d.id]: z } })}
            />
          </View>
        ))}
      </Kart>

      {hata && <Not hata>{hata}</Not>}
      <Buton yazi="Programımı oluştur" onPress={olustur} />
      {iptal && <Buton yazi="Vazgeç" ikincil onPress={iptal} />}
      <Text style={ortakStil.soluk}>Son güncelleme: {SON_GUNCELLEME}</Text>
    </Ekran>
  );
}

// ---------------------------------------------------------------- Program görünümü

function ProgramGorunumu({ ayarlar, duzenle }: { ayarlar: Ayarlar; duzenle: () => void }) {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  const bugun = bugunMetni();
  const sinav = SINAVLAR[ayarlar.sinavId as keyof typeof SINAVLAR] as Sinav;
  const plan = useMemo(
    () => programOlustur({ ...ayarlar, sinav, baslangic: bugun }),
    [ayarlar, sinav, bugun],
  );
  const [hafta, setHafta] = useState(0);
  const gun = kalanGun(bugun, ayarlar.sinavTarihi);

  if (plan.durum !== 'tamam') {
    return (
      <Ekran>
        <GeriSayim gun={gun} />
        <Not hata>{plan.mesaj}</Not>
        <Buton yazi="Ayarları değiştir" onPress={duzenle} />
      </Ekran>
    );
  }

  const o = plan.ozet;
  const h = plan.haftalar[Math.min(hafta, plan.haftalar.length - 1)];
  const tekrarBaslangic = plan.haftalar.flatMap((x) => x.gunler).find((g) => g.tekrarDonemi);

  return (
    <Ekran>
      <Kart>
        <Baslik>{sinav.ad}</Baslik>
        <GeriSayim gun={gun} calismaDakika={o.konuDakika + o.tekrarDakika} />
        <Text style={ortakStil.soluk}>
          Sınav: {tarihYazi(ayarlar.sinavTarihi)} · {o.calismaGunu} çalışma günü, günde {sureYazi(o.gunlukDakika)}
        </Text>
        {tekrarBaslangic && (
          <Text style={ortakStil.soluk}>
            {tarihYazi(tekrarBaslangic.tarih)} itibarıyla tekrar ve deneme dönemi ({o.tekrarGunu} gün).
          </Text>
        )}
      </Kart>

      {o.yetismeyenKonular.length > 0 && (
        <Not>
          Kalan sürede {o.yetismeyenKonular.length} konuya yer kalmadı. Günlük süreyi artırmayı ya da bu
          konuları bildiğin konulardan seçmeyi düşünebilirsin.
        </Not>
      )}

      <View style={stil.haftaSecici}>
        <Pressable
          onPress={() => setHafta(Math.max(0, hafta - 1))}
          disabled={hafta === 0}
          accessibilityRole="button"
          accessibilityLabel="Önceki hafta"
          style={[stil.ok, hafta === 0 && { opacity: 0.3 }]}>
          <Text style={stil.okYazi}>‹</Text>
        </Pressable>
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={ortakStil.baslik}>{h.no}. hafta</Text>
          <Text style={ortakStil.soluk}>
            {tarihYazi(h.gunler[0].tarih, false)} – {tarihYazi(h.gunler[h.gunler.length - 1].tarih, false)} · toplam{' '}
            {plan.haftalar.length} hafta
          </Text>
        </View>
        <Pressable
          onPress={() => setHafta(Math.min(plan.haftalar.length - 1, hafta + 1))}
          disabled={hafta >= plan.haftalar.length - 1}
          accessibilityRole="button"
          accessibilityLabel="Sonraki hafta"
          style={[stil.ok, hafta >= plan.haftalar.length - 1 && { opacity: 0.3 }]}>
          <Text style={stil.okYazi}>›</Text>
        </Pressable>
      </View>

      {h.gunler.map((g) => (
        <Kart key={g.tarih} style={g.dinlenme ? { backgroundColor: R.dinlenme } : undefined}>
          <View style={stil.gunBaslik}>
            <Text style={[ortakStil.yazi, { fontWeight: '700' }]}>
              {g.gunAdi}, {tarihYazi(g.tarih, false)}
            </Text>
            {!g.dinlenme && <Text style={ortakStil.soluk}>{sureYazi(g.toplamDakika)}</Text>}
          </View>
          {g.dinlenme ? (
            <Text style={ortakStil.soluk}>Dinlenme günü</Text>
          ) : (
            g.oturumlar.map((ot, i) => (
              <View key={i} style={stil.oturum}>
                <View style={{ flex: 1 }}>
                  <Text style={[ortakStil.yazi, { fontWeight: '600' }]}>
                    {ot.ders}
                    {ot.tur === 'deneme' && <Text style={{ color: R.deneme }}> · Deneme</Text>}
                    {ot.tur === 'tekrar' && <Text style={{ color: R.tekrar }}> · Tekrar</Text>}
                  </Text>
                  <Text style={ortakStil.soluk}>{ot.konu}</Text>
                </View>
                <Text style={ortakStil.soluk}>{sureYazi(ot.dakika)}</Text>
              </View>
            ))
          )}
        </Kart>
      ))}

      {sinav.konularTaslak && (
        <Text style={ortakStil.soluk}>Konu listesi taslaktır; MEB ve ÖSYM müfredatına göre gözden geçirilmektedir.</Text>
      )}
      <Buton
        yazi="Bu haftayı paylaş"
        ikincil
        onPress={() => {
          const satirlar = h.gunler.map((g) =>
            g.dinlenme
              ? `${g.gunAdi}, ${tarihYazi(g.tarih, false)}: Dinlenme`
              : `${g.gunAdi}, ${tarihYazi(g.tarih, false)}:\n${g.oturumlar.map((ot) => `  • ${ot.ders} – ${ot.konu} (${sureYazi(ot.dakika)})`).join('\n')}`,
          );
          Share.share({ message: `${sinav.ad} · ${h.no}. hafta çalışma programım\n\n${satirlar.join('\n\n')}` }).catch(() => {});
        }}
      />
      <Buton yazi="Ayarları değiştir" ikincil onPress={duzenle} />
    </Ekran>
  );
}

const useStil = stilOlustur((R) => StyleSheet.create({
  sinavSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Bosluk.m,
    borderWidth: 1,
    borderColor: R.cizgi,
    borderRadius: 8,
    padding: Bosluk.m,
    minHeight: 48,
  },
  sinavSecili: { borderColor: R.ana, backgroundColor: R.anaAcik },
  radyo: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: R.secimCizgi },
  radyoSecili: { borderColor: R.ana, borderWidth: 6 },
  girdi: {
    borderWidth: 1,
    borderColor: R.secimCizgi,
    borderRadius: 8,
    paddingHorizontal: Bosluk.m,
    paddingVertical: 10,
    fontSize: 17,
    color: R.yazi,
    backgroundColor: R.kart,
    minHeight: 48,
  },
  haftaSecici: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.s },
  ok: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: R.kart,
    borderWidth: 1,
    borderColor: R.cizgi,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okYazi: { fontSize: 28, color: R.ana, lineHeight: 30 },
  gunBaslik: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  oturum: {
    flexDirection: 'row',
    gap: Bosluk.m,
    paddingTop: Bosluk.s,
    borderTopWidth: 1,
    borderTopColor: R.ayirac,
  },
}));
