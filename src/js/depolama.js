// Tarayıcıda (localStorage) okuma/yazma ve yedek alma.
// Veriler SADECE bu cihazda ve bu tarayıcıda durur; sunucuya hiçbir şey gönderilmez (CLAUDE.md, Bölüm 6).
// Her fonksiyon isteğe bağlı bir `depo` alır; testlerde gerçek localStorage yerine sahte depo verilir.

export const ANAHTAR = 'sinav-calisma-programi';
export const SURUM = 1;

function bosVeri() {
  return { surum: SURUM, ayarlar: null, bitenKonular: {} };
}

function varsayilanDepo() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null; // bazı gizli sekmelerde localStorage'a erişim hata verir
  }
}

/** Tarayıcı kayıt yapabiliyor mu? (Gizli sekme, kapalı çerezler vb. durumlarda false.) */
export function depolamaKullanilabilir(depo = varsayilanDepo()) {
  if (!depo) return false;
  try {
    depo.setItem(`${ANAHTAR}-deneme`, '1');
    depo.removeItem(`${ANAHTAR}-deneme`);
    return true;
  } catch {
    return false;
  }
}

/** Kayıtlı veriyi okur. Kayıt yoksa ya da bozuksa boş veri döner. */
export function veriOku(depo = varsayilanDepo()) {
  if (!depo) return bosVeri();
  try {
    const metin = depo.getItem(ANAHTAR);
    if (!metin) return bosVeri();
    return dogrula(JSON.parse(metin));
  } catch {
    return bosVeri();
  }
}

/** Veriyi kaydeder. Başarılıysa true döner. */
export function veriYaz(veri, depo = varsayilanDepo()) {
  if (!depo) return false;
  try {
    depo.setItem(ANAHTAR, JSON.stringify(dogrula(veri)));
    return true;
  } catch {
    return false;
  }
}

/** Program formundaki ayarları kaydeder. */
export function ayarlariKaydet(ayarlar, depo = varsayilanDepo()) {
  const veri = veriOku(depo);
  veri.ayarlar = ayarlar;
  return veriYaz(veri, depo);
}

/** Konu anahtarı: aynı ada sahip konular farklı derslerde karışmasın diye ders kimliği eklenir. */
export function konuAnahtari(dersId, konu) {
  return `${dersId}::${konu}`;
}

/** Bir konuyu "bitti" ya da "bitmedi" olarak işaretler. */
export function konuIsaretle(sinavId, anahtar, bitti, depo = varsayilanDepo()) {
  const veri = veriOku(depo);
  const liste = new Set(veri.bitenKonular[sinavId] || []);
  if (bitti) liste.add(anahtar); else liste.delete(anahtar);
  veri.bitenKonular[sinavId] = [...liste];
  return veriYaz(veri, depo);
}

/** Bir sınav için biten konu anahtarlarını Set olarak verir. */
export function bitenKonular(sinavId, depo = varsayilanDepo()) {
  return new Set(veriOku(depo).bitenKonular[sinavId] || []);
}

/** İndirilecek yedek dosyasının içeriği (JSON metni). */
export function yedekMetni(depo = varsayilanDepo()) {
  const veri = veriOku(depo);
  return JSON.stringify({ ...veri, yedekTarihi: new Date().toISOString() }, null, 2);
}

/**
 * Yedek dosyasını okuyup kaydeder. Dosya uygun değilse anlaşılır bir Türkçe mesajla hata fırlatır.
 */
export function yedektenYukle(metin, depo = varsayilanDepo()) {
  let ham;
  try {
    ham = JSON.parse(metin);
  } catch {
    throw new Error('Bu dosya okunamadı. Lütfen bu siteden indirdiğin .json yedek dosyasını seç.');
  }
  if (!ham || typeof ham !== 'object' || ham.surum === undefined || typeof ham.bitenKonular !== 'object') {
    throw new Error('Bu dosya bir çalışma programı yedeği değil.');
  }
  if (ham.surum > SURUM) {
    throw new Error('Bu yedek sitenin daha yeni bir sürümüyle alınmış. Sayfayı yenileyip tekrar dene.');
  }
  const veri = dogrula(ham);
  if (!veriYaz(veri, depo)) throw new Error('Yedek kaydedilemedi. Tarayıcın kayıt yapmaya izin vermiyor olabilir.');
  return veri;
}

// Dışarıdan gelen veriyi beklenen biçime getirir; tanınmayan alanları atar.
function dogrula(ham) {
  const veri = bosVeri();
  if (!ham || typeof ham !== 'object') return veri;
  if (ham.ayarlar && typeof ham.ayarlar === 'object') veri.ayarlar = ham.ayarlar;
  if (ham.bitenKonular && typeof ham.bitenKonular === 'object') {
    for (const [sinavId, liste] of Object.entries(ham.bitenKonular)) {
      if (Array.isArray(liste)) veri.bitenKonular[sinavId] = liste.filter((x) => typeof x === 'string');
    }
  }
  return veri;
}
