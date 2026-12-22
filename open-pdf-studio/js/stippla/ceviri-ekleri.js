// Upstream'in tr/de dosyalarında eksik ya da İngilizce kalan, ana ekranda
// görünen metinler. Upstream JSON'ları değişmesin diye yükleme sırasında
// eklenir (i18n/config.js); upstream kendi çevirisini verdiğinde o kazanır.

import { cumleDuzeniAgaci } from './cumle-duzeni.js';

const EKLER = {
  en: { ribbon: { measure: { schedule: 'Quantities' } } },
  tr: {
    ribbon: {
      measure: { schedule: 'Metraj' },
      comment: { fontSize: 'Boyut' },
      home: {
        blockSelect: 'Blok seçimi',
        blockSelectTitle: 'Blok seçimi: metni seçmek için çevresine bir dikdörtgen çiz. Ctrl+Alt aynı işi düğmesiz yapar.',
      },
    },
    common: { account: { signIn: 'Oturum aç', statusSignedOut: 'Oturum açılmadı', statusSignedIn: 'Oturum açık: {{name}}' } },
    statusbar: {
      pageScale: {
        label: 'Ölçek:', notSet: 'Ayarlanmadı', document: '{{scale}} (belge)', calibrated: 'Kalibre edildi',
        clear: 'Sayfa ölçeğini kaldır', calibrate: 'Ölçek kalibrasyonu...',
      },
    },
  },
  de: {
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

/** Bir dilin bir ad alanına Stippla'nın eklerini katar. */
export function stipplaCeviri(dil, adAlani, veri) {
  const ek = EKLER[dil]?.[adAlani];
  const sonuc = ek ? birlestir(veri, ek) : veri;
  return dil === 'en' ? cumleDuzeniAgaci(sonuc) : sonuc;
}
