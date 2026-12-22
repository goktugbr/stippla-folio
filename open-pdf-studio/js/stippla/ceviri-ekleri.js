// Upstream'in tr/de dosyalarında eksik ya da İngilizce kalan, ana ekranda
// görünen metinler. Upstream JSON'ları değişmesin diye yükleme sırasında
// eklenir (i18n/config.js); upstream kendi çevirisini verdiğinde o kazanır.

import { cumleDuzeniAgaci } from './cumle-duzeni.js';

/** Düz "a.b.c" anahtarlı ek metinler; yalnız o dil yüklenirken gelir. */
const DUZ = {};
const EK_DOSYALARI = { tr: () => import('./ceviri-tr.js'), de: () => import('./ceviri-de.js') };

/** Dilin ek metinlerini hazırlar; stipplaCeviri'den önce çağrılır. */
export async function ekMetinleriYukle(dil) {
  if (EK_DOSYALARI[dil]) DUZ[dil] ??= (await EK_DOSYALARI[dil]()).default;
}
/** Upstream'in İngilizce metinleri; önce yüklenir (i18n/config.js). */
const ingilizce = {};

const EKLER = {
  en: { ribbon: { measure: { schedule: 'Quantities' } }, common: { stipplaViewerMode: 'Viewer mode' } },
  tr: {
    ribbon: {
      measure: { schedule: 'Metraj' },
      comment: { fontSize: 'Boyut' },
      home: {
        blockSelect: 'Blok seçimi',
        blockSelectTitle: 'Blok seçimi: metni seçmek için çevresine bir dikdörtgen çiz. Ctrl+Alt aynı işi düğmesiz yapar.',
      },
    },
    common: { stipplaViewerMode: 'Görüntüleyici modu', account: { signIn: 'Oturum aç', statusSignedOut: 'Oturum açılmadı', statusSignedIn: 'Oturum açık: {{name}}' } },
    statusbar: {
      pageScale: {
        label: 'Ölçek:', notSet: 'Ayarlanmadı', document: '{{scale}} (belge)', calibrated: 'Kalibre edildi',
        clear: 'Sayfa ölçeğini kaldır', calibrate: 'Ölçek kalibrasyonu...',
      },
    },
  },
  de: {
    common: { stipplaViewerMode: 'Ansichtsmodus' },
    ribbon: {
      measure: { schedule: 'Mengen' },
      comment: { fontSize: 'Größe' },
      home: {
        blockSelect: 'Blockauswahl',
        blockSelectTitle: 'Blockauswahl: Zieh ein Rechteck um den Text, um ihn auszuwählen. Mit Strg+Alt geht das auch ohne die Schaltfläche.',
      },
    },
    statusbar: {
      pageScale: {
        label: 'Maßstab:', notSet: 'Nicht festgelegt', document: '{{scale}} (Dokument)', calibrated: 'Kalibriert',
        clear: 'Seitenmaßstab entfernen', calibrate: 'Maßstab kalibrieren...',
      },
    },
  },
};

// Upstream'in çevirmeden bıraktığı İngilizce değerler; bunların yerine bizimki geçer.
const INGILIZCE = new Set([
  'Sign in', 'Not signed in', 'Signed in: {{name}}', 'Scale:', 'Not set', '{{scale}} (document)',
  'Calibrated', 'Clear Page Scale', 'Scale Calibration...', 'SCHEDULE', 'QUANTITIES', 'Size',
]);

function birlestir(asil, ek) {
  const sonuc = { ...asil };
  for (const [k, v] of Object.entries(ek)) {
    if (typeof v === 'object') sonuc[k] = birlestir(asil?.[k] || {}, v);
    else if (asil?.[k] === undefined || INGILIZCE.has(asil[k])) sonuc[k] = v;
  }
  return sonuc;
}

const bul = (veri, yol) => yol.reduce((o, k) => o?.[k], veri);

/** Eksik ya da İngilizceyle aynı kalan metinlerin yerine bizimkini koyar. */
function duzEkle(veri, ek, en) {
  const sonuc = structuredClone(veri);
  for (const [anahtar, metin] of Object.entries(ek)) {
    const yol = anahtar.split('.');
    const simdi = bul(sonuc, yol);
    if (simdi !== undefined && simdi !== bul(en, yol)) continue;
    const son = yol.pop();
    let o = sonuc;
    for (const k of yol) o = (o[k] ??= {});
    o[son] = metin;
  }
  return sonuc;
}

/** Bir dilin bir ad alanına Stippla'nın eklerini katar. */
export function stipplaCeviri(dil, adAlani, veri) {
  const ek = EKLER[dil]?.[adAlani];
  let sonuc = ek ? birlestir(veri, ek) : veri;
  if (dil === 'en') ingilizce[adAlani] = veri;
  const duz = DUZ[dil]?.[adAlani];
  if (duz) sonuc = duzEkle(sonuc, duz, ingilizce[adAlani]);
  return dil === 'en' ? cumleDuzeniAgaci(sonuc) : sonuc;
}
