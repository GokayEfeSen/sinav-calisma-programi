// "Bugün" sekmesi: bugünün görevleri (programdan), çalışma serisi, odak süresi ve rozetler.
// Hepsi ücretsizdir; veriler telefonda kalır.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Baslik, Buton, Ekran, GeriSayim, IlerlemeCubugu, Kart, Not, useOrtakStil } from '@/bilesenler';
import { bugunkuTekrarlar, gorevAnahtari, gorevIsaretle, gunKaydi, rozetler, seriBilgisi, tekrarYapildi } from '@/gunluk';
import { kayitliSayaciIsle } from '@/odak';
import { KISA_AD, SINAVLAR, bugunMetni, kalanGun, programOlustur, sureYazi, tarihYazi, veriOku } from '@/ortak';
import { Bosluk, stilOlustur, useRenk } from '@/tema';
import { widgetGuncelle } from '@/widget';

export default function BugunEkrani() {
  const R = useRenk();
  const stil = useStil();
  const ortakStil = useOrtakStil();
  // Kayıttan okunan her şey state'te durur; sekmeye her dönüldüğünde (ör. odak sayacından sonra) yenilenir.
  const [veri, setVeri] = useState(oku);
  useFocusEffect(
    useCallback(() => {
      kayitliSayaciIsle();
      widgetGuncelle();
      setVeri(oku());
    }, []),
  );

  const { bugun, ayarlar, kayit, seri, rozetListesi, tekrarlar } = veri;
  const [tumTekrarlar, setTumTekrarlar] = useState(false);
  const sinav = ayarlar && ayarlar.sinavId in SINAVLAR ? SINAVLAR[ayarlar.sinavId] : null;
  const plan = useMemo(
    () => (ayarlar && sinav ? programOlustur({ ...ayarlar, sinav, baslangic: bugun }) : null),
    [ayarlar, sinav, bugun],
  );
  const bitenKume = new Set(kayit.biten);

  const gun = plan && plan.durum === 'tamam' ? plan.haftalar[0]?.gunler.find((g) => g.tarih === bugun) : undefined;
  const gorevler = gun?.oturumlar ?? [];

  function isaretle(anahtar: string) {
    gorevIsaretle(anahtar, !bitenKume.has(anahtar), bugun);
    setVeri(oku());
  }

  const bitenSayi = gorevler.filter((o, i) => bitenKume.has(gorevAnahtari(o, i))).length;
  const kazanilan = rozetListesi.filter((r) => r.kazanildi).length;

  return (
    <Ekran>
      {sinav && ayarlar && (
        <Kart>
          <Text style={ortakStil.soluk}>
            {KISA_AD[sinav.id] ?? sinav.ad} · {tarihYazi(ayarlar.sinavTarihi)}
          </Text>
          <GeriSayim gun={kalanGun(bugun, ayarlar.sinavTarihi)} />
        </Kart>
      )}

      <Kart>
        <View style={stil.seriSatir}>
          <Text style={stil.ates} accessibilityElementsHidden importantForAccessibility="no">
            🔥
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={[stil.seriSayi, { color: seri.simdiki > 0 ? R.ates : R.soluk }]}>
              {seri.simdiki} günlük seri
            </Text>
            <Text style={ortakStil.soluk}>
              {seri.bugunAktif
                ? 'Bugünü de çalıştın, seri devam ediyor!'
                : seri.simdiki > 0
                  ? 'Bugün bir görev bitir ya da odak oturumu yap, serin devam etsin.'
                  : 'Bir görev bitir ya da odak oturumu yap, serin başlasın.'}
            </Text>
            <Text style={ortakStil.soluk}>En uzun seri: {seri.enUzun} gün</Text>
          </View>
        </View>
      </Kart>

      <Kart>
        <Baslik>Bugünün görevleri</Baslik>
        {!sinav && (
          <>
            <Text style={ortakStil.yazi}>Önce programını oluştur; bugünün dersleri burada listelenir.</Text>
            <Buton yazi="Program oluştur" onPress={() => router.navigate('/program')} />
          </>
        )}
        {sinav && plan?.durum === 'hata' && <Not hata>{plan.mesaj}</Not>}
        {sinav && plan?.durum === 'tamam' && gorevler.length === 0 && (
          <Text style={ortakStil.yazi}>Bugün programında görev yok. Dinlenmeyi de ihmal etme!</Text>
        )}
        {gorevler.length > 0 && (
          <>
            <Text style={ortakStil.soluk}>
              {bitenSayi}/{gorevler.length} görev bitti · toplam {sureYazi(gun?.toplamDakika ?? 0)}
            </Text>
            <IlerlemeCubugu yuzde={(bitenSayi / gorevler.length) * 100} />
          </>
        )}
        {gorevler.map((o, i) => {
          const anahtar = gorevAnahtari(o, i);
          const bitti = bitenKume.has(anahtar);
          return (
            <View key={anahtar} style={stil.gorev}>
              <Pressable
                onPress={() => isaretle(anahtar)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: bitti }}
                accessibilityLabel={`${o.ders}: ${o.konu}, ${sureYazi(o.dakika)}`}
                style={stil.gorevMetin}>
                <Ionicons
                  name={bitti ? 'checkmark-circle' : 'ellipse-outline'}
                  size={28}
                  color={bitti ? R.basari : R.secimCizgi}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[ortakStil.yazi, { fontWeight: '600' }, bitti && stil.ustuCizili]}>
                    {o.ders}
                    {o.tur === 'deneme' && <Text style={{ color: R.deneme }}> · Deneme</Text>}
                    {o.tur === 'tekrar' && <Text style={{ color: R.tekrar }}> · Tekrar</Text>}
                  </Text>
                  <Text style={[ortakStil.soluk, bitti && stil.ustuCizili]}>
                    {o.konu} · {sureYazi(o.dakika)}
                  </Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/odak', params: { dersId: o.dersId, ders: o.ders, konu: o.konu } })
                }
                accessibilityRole="button"
                accessibilityLabel={`${o.ders} için odak sayacını aç`}
                style={stil.odakDugme}>
                <Ionicons name="timer-outline" size={22} color={R.ana} />
              </Pressable>
            </View>
          );
        })}
      </Kart>

      {tekrarlar.length > 0 && (
        <Kart>
          <Baslik>Tekrar zamanı</Baslik>
          <Text style={ortakStil.soluk}>
            Bitirdiğin konuları aralıklarla tekrar etmek unutmayı azaltır. Tekrar ettiğin konuya dokun.
          </Text>
          {(tumTekrarlar ? tekrarlar : tekrarlar.slice(0, 5)).map((t) => (
            <Pressable
              key={t.id}
              onPress={() => {
                tekrarYapildi(t.id);
                setVeri(oku());
              }}
              accessibilityRole="button"
              accessibilityLabel={`${t.ders}: ${t.konu}. ${t.yapilan + 1}. tekrar. Tekrar ettim olarak işaretle`}
              style={[stil.gorev, stil.gorevMetin]}>
              <Ionicons name="refresh-circle-outline" size={28} color={R.tekrar} />
              <View style={{ flex: 1 }}>
                <Text style={[ortakStil.yazi, { fontWeight: '600' }]}>{t.konu}</Text>
                <Text style={ortakStil.soluk}>
                  {t.ders} · {t.yapilan + 1}. tekrar{t.gecikme > 0 ? ` · ${t.gecikme} gün gecikti` : ''}
                </Text>
              </View>
              <Text style={[ortakStil.soluk, { color: R.ana, fontWeight: '700' }]}>Ettim</Text>
            </Pressable>
          ))}
          {tekrarlar.length > 5 && !tumTekrarlar && (
            <Buton yazi={`Tümünü göster (${tekrarlar.length})`} ikincil onPress={() => setTumTekrarlar(true)} />
          )}
        </Kart>
      )}

      <Kart>
        <Baslik>Odak sayacı</Baslik>
        <Text style={ortakStil.yazi}>
          Bugün {kayit.odakOturum} oturum · {sureYazi(kayit.odakDakika)} odaklandın.
        </Text>
        <Text style={ortakStil.soluk}>25 dakika çalış, 5 dakika dinlen. Görevlerin yanındaki saat simgesiyle de başlatabilirsin.</Text>
        <Buton yazi="Odak oturumu başlat" onPress={() => router.push('/odak')} />
      </Kart>

      <Kart>
        <Baslik>Rozetler</Baslik>
        <Text style={ortakStil.soluk}>
          {kazanilan}/{rozetListesi.length} rozet kazandın.
        </Text>
        <View style={stil.rozetler}>
          {rozetListesi.map((r) => (
            <View
              key={r.id}
              style={[stil.rozet, !r.kazanildi && stil.rozetKilitli]}
              accessible
              accessibilityLabel={`${r.ad}: ${r.aciklama}. ${r.kazanildi ? 'Kazanıldı' : 'Henüz kazanılmadı'}`}>
              <Text style={[stil.rozetSimge, !r.kazanildi && { opacity: 0.35 }]}>{r.simge}</Text>
              <Text style={[stil.rozetAd, !r.kazanildi && { color: R.soluk }]} numberOfLines={2}>
                {r.ad}
              </Text>
              {!r.kazanildi && (
                <Text style={stil.rozetAciklama} numberOfLines={2}>
                  {r.aciklama}
                </Text>
              )}
            </View>
          ))}
        </View>
      </Kart>
    </Ekran>
  );
}

function oku() {
  const bugun = bugunMetni();
  return {
    bugun,
    ayarlar: veriOku().ayarlar,
    kayit: gunKaydi(bugun),
    seri: seriBilgisi(),
    rozetListesi: rozetler(),
    tekrarlar: bugunkuTekrarlar(),
  };
}

const useStil = stilOlustur((R) =>
  StyleSheet.create({
    seriSatir: { flexDirection: 'row', alignItems: 'center', gap: Bosluk.m },
    ates: { fontSize: 40 },
    seriSayi: { fontSize: 22, fontWeight: '800' },
    gorev: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Bosluk.s,
      borderTopWidth: 1,
      borderTopColor: R.ayirac,
      paddingTop: Bosluk.m,
    },
    gorevMetin: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Bosluk.m, minHeight: 44 },
    ustuCizili: { textDecorationLine: 'line-through', color: R.soluk },
    odakDugme: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: R.anaAcik,
    },
    rozetler: { flexDirection: 'row', flexWrap: 'wrap', gap: Bosluk.s },
    rozet: {
      width: '31%',
      flexGrow: 1,
      alignItems: 'center',
      padding: Bosluk.s,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: R.ana,
      backgroundColor: R.anaAcik,
      gap: 2,
    },
    rozetKilitli: { borderColor: R.cizgi, backgroundColor: R.kart },
    rozetSimge: { fontSize: 28 },
    rozetAd: { fontSize: 13, fontWeight: '700', color: R.yazi, textAlign: 'center' },
    rozetAciklama: { fontSize: 11, color: R.soluk, textAlign: 'center' },
  }),
);
