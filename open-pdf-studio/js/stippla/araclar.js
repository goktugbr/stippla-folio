// Stippla Folio: "Tum araclar" listesi.
// Her arac ya upstream'deki bir serit dugmesini (id) ya da bir cekirdek
// komutu calistirir; boylece upstream kodu degismeden hepsine tek yerden
// ulasilir. `belge: true` olanlar acik bir PDF ister.

export const GRUPLAR = [
  { id: 'olustur', renk: '#d7373f' },
  { id: 'duzenle', renk: '#e68619' },
  { id: 'sayfalar', renk: '#2d9d78' },
  { id: 'yorum', renk: '#e8b10e' },
  { id: 'imza', renk: '#9256d9' },
  { id: 'tara', renk: '#1473e6' },
  { id: 'olcum', renk: '#0d66d0' },
  { id: 'koru', renk: '#4b4b4b' },
  { id: 'disa', renk: '#00897b' },
];

// ikon: 24x24 SVG yol verisi
export const ARACLAR = [
  { grup: 'olustur', ad: 'anaSayfa', stippla: 'ana-sayfa', ikon: 'M3 11l9-8 9 8 M5 9v12h14V9' },
  { grup: 'olustur', ad: 'bosAlan', stippla: 'bos-alan', ikon: 'M4 4h16v16H4z M4 9h16' },
  { grup: 'olustur', ad: 'gorsellerdenPdf', stippla: 'gorsellerden-pdf', ikon: 'M4 5h16v14H4z M8 10a1.5 1.5 0 100-.01 M20 15l-5-5-8 9' },
  { grup: 'olustur', ad: 'yeni', komut: 'file.new', ikon: 'M6 3h8l4 4v14H6z M14 3v4h4 M12 11v6 M9 14h6' },
  { grup: 'olustur', ad: 'birlestir', komut: 'stippla:birlestir', ikon: 'M4 4h7v9H4z M13 11h7v9h-7z M11 8h4v3' },
  { grup: 'olustur', ad: 'karsilastir', dugme: 'ribbon-compare', ikon: 'M3 4h8v16H3z M13 4h8v16h-8z M11 12h2' },
  { grup: 'duzenle', ad: 'metinDuzenle', dugme: 'ep-edit-text', belge: true, ikon: 'M4 6h12 M10 6v13 M14 18l5-5 2 2-5 5h-2z' },
  { grup: 'duzenle', ad: 'metinEkle', dugme: 'ep-add-text', belge: true, ikon: 'M5 5h14 M12 5v14 M8 19h8' },
  { grup: 'duzenle', ad: 'taramaMetni', dugme: 'ep-scan-text', belge: true, ikon: 'M4 8V5h3 M17 5h3v3 M20 16v3h-3 M7 19H4v-3 M9 10h6 M12 10v6' },
  { grup: 'duzenle', ad: 'filigran', dugme: 'add-watermark', belge: true, ikon: 'M6 3h12v18H6z M8 15l8-6' },
  { grup: 'duzenle', ad: 'ustAlt', dugme: 'add-header-footer', belge: true, ikon: 'M6 3h12v18H6z M8 6h8 M8 18h8' },
  { grup: 'sayfalar', ad: 'sayfaDuzenle', dugme: 'edit-pages', belge: true, ikon: 'M3 3h7v8H3z M13 3h7v8h-7z M3 13h7v8H3z M13 13h7v8h-7z' },
  { grup: 'sayfalar', ad: 'ekle', dugme: 'insert-page', belge: true, ikon: 'M6 3h12v18H6z M12 9v6 M9 12h6' },
  { grup: 'sayfalar', ad: 'sil', dugme: 'delete-page', belge: true, ikon: 'M6 3h12v18H6z M9 12h6' },
  { grup: 'sayfalar', ad: 'cikar', dugme: 'extract-pages', belge: true, ikon: 'M4 3h10v18H4z M14 12h7 M18 9l3 3-3 3' },
  { grup: 'sayfalar', ad: 'bol', dugme: 'split-document', belge: true, ikon: 'M4 3h7v7H4z M13 14h7v7h-7z M11 6h4a2 2 0 012 2v4' },
  { grup: 'sayfalar', ad: 'dondur', dugme: 'rotate-right', belge: true, ikon: 'M20 12a8 8 0 11-3-6.2 M20 4v5h-5' },
  { grup: 'sayfalar', ad: 'kirp', dugme: 'ep-crop-margins', belge: true, ikon: 'M6 2v16h16 M2 6h16v16' },
  { grup: 'sayfalar', ad: 'boyut', dugme: 'ep-resize-pages', belge: true, ikon: 'M4 4h16v16H4z M9 15l6-6 M11 9h4v4' },
  { grup: 'yorum', ad: 'vurgula', dugme: 'tool-highlight', belge: true, ikon: 'M4 20h16 M7 16l9-9 3 3-9 9H7z' },
  { grup: 'yorum', ad: 'not', dugme: 'tool-comment', belge: true, ikon: 'M4 4h16v12H9l-5 4z' },
  { grup: 'yorum', ad: 'metinKutusu', dugme: 'tool-textbox', belge: true, ikon: 'M3 5h18v14H3z M7 9h10 M12 9v7' },
  { grup: 'yorum', ad: 'belirtme', dugme: 'tool-callout', belge: true, ikon: 'M10 4h11v8H10z M10 12l-6 7' },
  { grup: 'yorum', ad: 'damga', dugme: 'tool-stamp', belge: true, ikon: 'M9 3h6v6l3 4H6l3-4z M5 17h14v3H5z' },
  { grup: 'yorum', ad: 'dosyaEkle', dugme: 'tool-file-attachment', belge: true, ikon: 'M16 7l-7 7a2 2 0 003 3l7-7a4 4 0 00-6-6l-7 7a6 6 0 008 8l5-5' },
  { grup: 'yorum', ad: 'duzlestirHepsi', dugme: 'ribbon-flatten-all', belge: true, ikon: 'M4 8l8-4 8 4-8 4z M4 12l8 4 8-4 M4 16l8 4 8-4' },
  { grup: 'imza', ad: 'imzala', dugme: 'tool-signature', belge: true, ikon: 'M3 17c3-6 5-6 6-3s3 3 5-2 3-3 4 0 M3 21h18' },
  { grup: 'imza', ad: 'dijitalImza', dugme: 'btn-digital-sign', belge: true, ikon: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z M9 12l2 2 4-4' },
  { grup: 'tara', ad: 'tara', dugme: 'ep-scan', ikon: 'M3 14h18v5H3z M6 14V5h9l3 3v6' },
  { grup: 'tara', ad: 'ocr', dugme: 'ep-ocr', belge: true, ikon: 'M4 8V5h3 M17 5h3v3 M20 16v3h-3 M7 19H4v-3 M8 12h8' },
  { grup: 'tara', ad: 'topluOcr', dugme: 'ep-batch-ocr', ikon: 'M3 6h6l2 2h10v11H3z M8 13h8' },
  { grup: 'tara', ad: 'duzlestir', dugme: 'ep-straighten', belge: true, ikon: 'M5 19L19 5 M5 5h14v14' },
  { grup: 'olcum', ad: 'kalibre', dugme: 'tool-measure-calibrate', belge: true, ikon: 'M3 16h18v4H3z M6 16v-2 M10 16v-3 M14 16v-2 M18 16v-3' },
  { grup: 'olcum', ad: 'mesafe', dugme: 'tool-measure-distance', belge: true, ikon: 'M4 12h16 M4 9v6 M20 9v6' },
  { grup: 'olcum', ad: 'alan', dugme: 'tool-measure-area', belge: true, ikon: 'M4 18l3-12 13 3-4 9z' },
  { grup: 'olcum', ad: 'cevre', dugme: 'tool-measure-perimeter', belge: true, ikon: 'M4 4h16v16H4z' },
  { grup: 'olcum', ad: 'aci', dugme: 'tool-measure-angle', belge: true, ikon: 'M4 20h16 M4 20L16 6 M10 20a6 6 0 00-2-4' },
  { grup: 'olcum', ad: 'metraj', dugme: 'btn-open-schedule', belge: true, ikon: 'M4 4h16v16H4z M4 9h16 M4 14h16 M10 4v16' },
  { grup: 'koru', ad: 'guvenlik', dugme: 'document-security', belge: true, ikon: 'M5 11h14v10H5z M8 11V7a4 4 0 018 0v4' },
  { grup: 'koru', ad: 'karart', dugme: 'tool-redaction', belge: true, ikon: 'M4 6h16 M4 12h16 M4 18h10 M3 10h12v4H3z' },
  { grup: 'koru', ad: 'karartUygula', dugme: 'btn-apply-redactions', belge: true, ikon: 'M5 12l4 4 10-10' },
  { grup: 'koru', ad: 'sikistir', dugme: 'ep-compress-pdf', belge: true, ikon: 'M14 2H6v20h12V6z M12 18v-6 M9.5 14.5L12 12l2.5 2.5' },
  { grup: 'koru', ad: 'erisilebilirlik', dugme: 'ribbon-accessibility-check', belge: true, ikon: 'M12 5a1.5 1.5 0 100-.01 M5 9h14 M12 9v5 M9 21l3-7 3 7' },
  { grup: 'disa', ad: 'dwg', dugme: 'btn-home-cad-export', belge: true, ikon: 'M4 4h16v16H4z M8 16l4-8 4 8 M9.5 13h5' },
  { grup: 'disa', ad: 'raster', dugme: 'btn-home-raster-pdf', belge: true, ikon: 'M4 4h16v16H4z M4 10h16 M10 4v16' },
  { grup: 'disa', ad: 'eposta', dugme: 'btn-home-email', belge: true, ikon: 'M3 5h18v14H3z M3 6l9 7 9-7' },
  { grup: 'disa', ad: 'yazdir', komut: 'file.print', belge: true, ikon: 'M6 9V3h12v6 M4 9h16v8H4z M7 14h10v7H7z' },
];

/** Aramaya uyan araclar (buyuk/kucuk harf ve Turkce karakter duyarsiz). */
export function araclariSuz(araclar, sorgu, etiket) {
  const sade = (s) => String(s || '').toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
  const q = sade(sorgu).trim();
  if (!q) return araclar;
  return araclar.filter((a) => sade(etiket(a)).includes(q));
}
