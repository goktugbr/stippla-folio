// Stippla Folio: kullanıcının düzenleyebildiği hızlı araç çubuğu (başlık çubuğunda).
// "Tüm araçlar"daki herhangi bir araç iğnelenip buraya eklenir; sağ tıkla
// sola/sağa taşınır ya da kaldırılır. Seçim bu bilgisayarda saklanır.
import { createSignal } from 'solid-js';
import { ARACLAR } from './araclar.js';
import { leesOpslag, schrijfOpslag } from '../core/opslag.js';

const ANAHTAR = 'stipplaHizliAraclar';
/** İlk açılışta çubukta duranlar: Acrobat'ta en çok kullanılanlar. */
export const VARSAYILAN = ['metinDuzenle', 'vurgula', 'not', 'imzala', 'mesafe', 'ocr'];
const GECERLI = new Set(ARACLAR.map((a) => a.ad));

/** Saklanan listeyi temizler: bilinmeyenleri ve tekrarları atar. */
export function listeyiTemizle(liste) {
  if (!Array.isArray(liste)) return null;
  const goruldu = new Set();
  return liste.filter((ad) => typeof ad === 'string' && GECERLI.has(ad) && !goruldu.has(ad) && goruldu.add(ad));
}

function oku() {
  try {
    const ham = leesOpslag(ANAHTAR);
    if (ham == null) return [...VARSAYILAN];
    return listeyiTemizle(JSON.parse(ham)) ?? [...VARSAYILAN];
  } catch { return [...VARSAYILAN]; }
}

const [liste, setListe] = createSignal(oku());
export const hizliAraclar = liste;

function yaz(yeni) {
  setListe(yeni);
  try { schrijfOpslag(ANAHTAR, JSON.stringify(yeni)); } catch { /* yok */ }
}

export const cubuktaMi = (ad) => liste().includes(ad);
export function cubugaEkleCikar(ad) {
  if (!GECERLI.has(ad)) return;
  yaz(cubuktaMi(ad) ? liste().filter((x) => x !== ad) : [...liste(), ad]);
}
/** Listede bir adımı taşır (yon: -1 sola, +1 sağa). */
export function tasi(dizi, ad, yon) {
  const i = dizi.indexOf(ad), j = i + yon;
  if (i < 0 || j < 0 || j >= dizi.length) return dizi;
  const kopya = [...dizi];
  [kopya[i], kopya[j]] = [kopya[j], kopya[i]];
  return kopya;
}
export const cubuktaTasi = (ad, yon) => yaz(tasi(liste(), ad, yon));
export const varsayilanaDon = () => yaz([...VARSAYILAN]);
export const aracBul = (ad) => ARACLAR.find((a) => a.ad === ad);
