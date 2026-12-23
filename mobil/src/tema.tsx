// Renkler ve tema (açık / koyu).
// Açık renkler web sitesiyle aynı (src/css/stil.css). İki temada da metin kontrastı 4.5:1'in üzerinde.
// Kullanım: bileşende `const R = useRenk()`; stiller için dosyada
//   const useStil = stilOlustur((R) => StyleSheet.create({...}));  ve bileşende  const stil = useStil();
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { uygulamaVerisiGuncelle, uygulamaVerisiOku, type TemaTercihi } from '@/uygulamaVerisi';

export type RenkPaleti = {
  zemin: string;
  kart: string;
  yazi: string;
  soluk: string;
  cizgi: string;
  ayirac: string; // kart içindeki ince çizgiler
  secimCizgi: string; // seçim düğmesi ve giriş kutusu kenarı
  ana: string;
  anaYazi: string; // "ana" renkli zemin üstündeki yazı
  anaAcik: string;
  basari: string;
  uyariZemin: string;
  uyariCizgi: string;
  hata: string;
  hataZemin: string;
  deneme: string;
  tekrar: string;
  dinlenme: string; // dinlenme günü kartı
  ates: string; // seri rengi
};

export const ACIK_RENKLER: RenkPaleti = {
  zemin: '#f7f7f4',
  kart: '#ffffff',
  yazi: '#1f2328',
  soluk: '#59636e',
  cizgi: '#d8dbe0',
  ayirac: '#eef0f2',
  secimCizgi: '#8c959f',
  ana: '#1d5fbf',
  anaYazi: '#ffffff',
  anaAcik: '#e8f0fb',
  basari: '#1a7f37',
  uyariZemin: '#fff8e1',
  uyariCizgi: '#e0b400',
  hata: '#b42318',
  hataZemin: '#fdecea',
  deneme: '#8250df',
  tekrar: '#9a6700',
  dinlenme: '#f1f2f4',
  ates: '#c2410c',
};

export const KOYU_RENKLER: RenkPaleti = {
  zemin: '#0f1216',
  kart: '#1a1e24',
  yazi: '#e6e8eb',
  soluk: '#a3acb7',
  cizgi: '#353b44',
  ayirac: '#2a2f37',
  secimCizgi: '#6e7681',
  ana: '#6ea8fe',
  anaYazi: '#0b1a33',
  anaAcik: '#1c2b44',
  basari: '#4ac26b',
  uyariZemin: '#2e2610',
  uyariCizgi: '#d4a72c',
  hata: '#ff7b72',
  hataZemin: '#3a1d1d',
  deneme: '#b392f0',
  tekrar: '#d4a72c',
  dinlenme: '#14171b',
  ates: '#fb923c',
};

/** Eski kod için: açık tema renkleri. Yeni kodda useRenk() kullan. */
export const Renk = ACIK_RENKLER;

export const Bosluk = { s: 6, m: 12, l: 16, xl: 24 };
export const Yaricap = 10;

export type { TemaTercihi };

type TemaDegeri = {
  R: RenkPaleti;
  koyu: boolean;
  tercih: TemaTercihi;
  tercihDegistir: (t: TemaTercihi) => void;
};

const TemaBaglami = createContext<TemaDegeri>({
  R: ACIK_RENKLER,
  koyu: false,
  tercih: 'sistem',
  tercihDegistir: () => {},
});

export function TemaSaglayici({ children }: { children: ReactNode }) {
  const sistem = useColorScheme();
  const [tercih, setTercih] = useState<TemaTercihi>(() => uygulamaVerisiOku().tema);
  const koyu = tercih === 'koyu' || (tercih === 'sistem' && sistem === 'dark');
  const tercihDegistir = useCallback((t: TemaTercihi) => {
    uygulamaVerisiGuncelle((v) => {
      v.tema = t;
    });
    setTercih(t);
  }, []);
  const deger = useMemo(
    () => ({ R: koyu ? KOYU_RENKLER : ACIK_RENKLER, koyu, tercih, tercihDegistir }),
    [koyu, tercih, tercihDegistir],
  );
  return <TemaBaglami.Provider value={deger}>{children}</TemaBaglami.Provider>;
}

export function useTema() {
  return useContext(TemaBaglami);
}

export function useRenk() {
  return useContext(TemaBaglami).R;
}

/** Temaya göre stil üreten bir kanca (hook) döndürür. Her tema için stiller bir kez hesaplanır. */
export function stilOlustur<T>(uret: (R: RenkPaleti) => T): () => T {
  const onbellek = new Map<RenkPaleti, T>();
  return function useStil() {
    const R = useRenk();
    let s = onbellek.get(R);
    if (!s) {
      s = uret(R);
      onbellek.set(R, s);
    }
    return s;
  };
}
