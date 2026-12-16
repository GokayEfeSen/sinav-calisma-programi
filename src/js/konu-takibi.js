// "Konu takibi" sayfası: konuları işaretleme, ilerleme yüzdesi, yedek indirme/yükleme.
import { SINAVLAR, SON_GUNCELLEME } from './sinavlar.js';
import { veriOku, konuIsaretle, bitenKonular, konuAnahtari, yedekMetni, yedektenYukle, depolamaKullanilabilir } from './depolama.js';
import { bugunMetni, el } from './ortak.js';

const sinavSecim = document.getElementById('sinav');
const derslerKap = document.getElementById('dersler');
const mesaj = document.getElementById('mesaj');

document.getElementById('son-guncelleme').textContent = SON_GUNCELLEME;
for (const s of Object.values(SINAVLAR)) sinavSecim.append(el('option', { value: s.id, text: s.ad }));

// Programda seçilen sınav varsa onunla aç.
const kayit = veriOku().ayarlar;
if (kayit && SINAVLAR[kayit.sinavId]) sinavSecim.value = kayit.sinavId;

function yuzde(biten, toplam) {
  return toplam ? Math.round((biten / toplam) * 100) : 0;
}

function ciz() {
  const sinav = SINAVLAR[sinavSecim.value];
  const biten = bitenKonular(sinav.id);
  derslerKap.replaceChildren();

  for (const d of sinav.dersler) {
    const baslikId = `ders-${d.id}`;
    const durumYazi = el('span', { class: 'soluk' });
    const cubuk = el('progress', { max: '100', 'aria-labelledby': baslikId });
    const liste = el('ul', { class: 'konu-liste' });

    const guncelle = () => {
      const sayi = d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length;
      durumYazi.textContent = `${sayi}/${d.konular.length} · %${yuzde(sayi, d.konular.length)}`;
      cubuk.value = yuzde(sayi, d.konular.length);
    };

    for (const konu of d.konular) {
      const anahtar = konuAnahtari(d.id, konu);
      const kutu = el('input', { type: 'checkbox' });
      kutu.checked = biten.has(anahtar);
      kutu.addEventListener('change', () => {
        if (kutu.checked) biten.add(anahtar); else biten.delete(anahtar);
        konuIsaretle(sinav.id, anahtar, kutu.checked);
        guncelle();
        genelGuncelle(sinav, biten);
      });
      liste.append(el('li', {}, el('label', {}, kutu, el('span', { text: konu }))));
    }
    guncelle();

    derslerKap.append(el('section', { class: 'kart', 'aria-labelledby': baslikId },
      el('div', { class: 'ders-baslik' }, el('h2', { id: baslikId, text: d.ad }), durumYazi),
      cubuk, liste));
  }
  if (sinav.konularTaslak) {
    derslerKap.append(el('p', { class: 'soluk', text: 'Konu listesi taslaktır; MEB ve ÖSYM müfredatına göre gözden geçirilmektedir.' }));
  }
  genelGuncelle(sinav, biten);
}

function genelGuncelle(sinav, biten) {
  const toplam = sinav.dersler.reduce((t, d) => t + d.konular.length, 0);
  const sayi = sinav.dersler.reduce((t, d) => t + d.konular.filter((k) => biten.has(konuAnahtari(d.id, k))).length, 0);
  document.getElementById('genel-yazi').textContent = `Toplam ilerleme: ${sayi}/${toplam} konu (%${yuzde(sayi, toplam)})`;
  document.getElementById('genel-ilerleme').value = yuzde(sayi, toplam);
}

function mesajGoster(metin, hata = false) {
  mesaj.className = hata ? 'hata-kutusu' : 'not';
  mesaj.textContent = metin;
}

document.getElementById('yedek-indir').addEventListener('click', () => {
  const blob = new Blob([yedekMetni()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = el('a', { href: url, download: `calisma-programi-yedek-${bugunMetni()}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  mesajGoster('Yedek dosyası indirildi.');
});

document.getElementById('yedek-dosya').addEventListener('change', async (e) => {
  const dosya = e.target.files[0];
  e.target.value = '';
  if (!dosya) return;
  if (!window.confirm('Yedek yüklenirse bu cihazdaki mevcut işaretlerin yedektekilerle değiştirilir. Devam edilsin mi?')) return;
  try {
    yedektenYukle(await dosya.text());
    ciz();
    mesajGoster('Yedek yüklendi.');
  } catch (hata) {
    mesajGoster(hata.message, true);
  }
});

sinavSecim.addEventListener('change', ciz);
ciz();

if (!depolamaKullanilabilir()) {
  mesajGoster('Tarayıcın kayıt yapmaya izin vermiyor (ör. gizli sekme). İşaretlerin sayfayı kapatınca silinir.', true);
}
