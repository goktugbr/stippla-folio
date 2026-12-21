// Stippla Folio: gorsellerden PDF olusturmanin saf hesaplari.
// DOM veya pdf-lib gerektirmez, node --test ile denenir.

// PDF noktasi (1/72 inc) cinsinden kagit boyutlari, dikey.
export const KAGITLAR = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  Letter: [612, 792],
};

// Kenar boslugu secenekleri (pt).
export const BOSLUKLAR = { yok: 0, dar: 18, normal: 36 };

// Kalite secenekleri: uzun kenarin en fazla kac piksel olacagi ve JPEG kalitesi.
// 'orijinal' dosyayi oldugu gibi gomer (JPEG ve PNG icin kayipsiz).
export const KALITELER = {
  orijinal: { maks: Infinity, jpeg: null },
  yuksek: { maks: 3508, jpeg: 0.9 },  // A4 300 dpi uzun kenar
  kucuk: { maks: 1754, jpeg: 0.75 },  // A4 150 dpi uzun kenar
};

const GORSEL_UZANTILARI = ['.jpg', '.jpeg', '.jpe', '.jfif', '.png', '.gif', '.bmp', '.webp', '.tif', '.tiff', '.avif', '.heic', '.heif', '.svg'];

export function gorselMi(ad) {
  const s = String(ad || '').toLowerCase();
  return GORSEL_UZANTILARI.some((u) => s.endsWith(u));
}

export function jpegMi(bytes) {
  return bytes?.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export function pngMi(bytes) {
  return bytes?.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
}

/**
 * JPEG'in EXIF yonu (1-8). Telefon fotograflarinin yan cikmasinin sebebi bu
 * degerdir; bulunamazsa 1.
 */
export function exifYonu(bytes) {
  if (!jpegMi(bytes)) return 1;
  let i = 2;
  while (i + 4 < bytes.length) {
    if (bytes[i] !== 0xff) return 1;
    const isaret = bytes[i + 1];
    const uzunluk = (bytes[i + 2] << 8) | bytes[i + 3];
    if (isaret === 0xe1 && bytes[i + 4] === 0x45 && bytes[i + 5] === 0x78 && bytes[i + 6] === 0x69 && bytes[i + 7] === 0x66) {
      const t = i + 10; // TIFF basligi
      const kucukSonlu = bytes[t] === 0x49;
      const u16 = (o) => (kucukSonlu ? bytes[o] | (bytes[o + 1] << 8) : (bytes[o] << 8) | bytes[o + 1]);
      const u32 = (o) => (kucukSonlu
        ? (bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24)) >>> 0
        : ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0);
      const ifd = t + u32(t + 4);
      if (ifd + 2 > bytes.length) return 1;
      const adet = u16(ifd);
      for (let k = 0; k < adet; k++) {
        const g = ifd + 2 + k * 12;
        if (g + 12 > bytes.length) return 1;
        if (u16(g) === 0x0112) {
          const v = u16(g + 8);
          return v >= 1 && v <= 8 ? v : 1;
        }
      }
      return 1;
    }
    if (isaret === 0xda) return 1; // goruntu verisi basladi, EXIF yok
    i += 2 + uzunluk;
  }
  return 1;
}

/** Donmeden sonra gorselin gorunen boyutu. */
export function donmusBoyut(gen, yuk, derece) {
  return ((derece % 180) + 180) % 180 === 90 ? [yuk, gen] : [gen, yuk];
}

/**
 * Bir gorselin sayfadaki yeri.
 * @param {object} o
 * @param {number} o.gen   gorunen piksel genisligi (donme uygulanmis)
 * @param {number} o.yuk   gorunen piksel yuksekligi
 * @param {'gorsel'|'A4'|'A3'|'Letter'} o.kagit
 * @param {'otomatik'|'dikey'|'yatay'} o.yon
 * @param {number} o.bosluk pt
 * @returns {{sayfaGen:number, sayfaYuk:number, x:number, y:number, w:number, h:number}}
 */
export function sayfaYerlesimi({ gen, yuk, kagit = 'A4', yon = 'otomatik', bosluk = 0 }) {
  if (!(gen > 0 && yuk > 0)) throw new Error('gecersiz gorsel boyutu');
  const yatayGorsel = gen > yuk;
  if (kagit === 'gorsel') {
    // Sayfa gorselin oraninda; uzun kenar A4 uzun kenari kadar, boylece
    // 12 MP bir fotograf 3 metrelik bir sayfa olmaz.
    const uzun = KAGITLAR.A4[1];
    const olcek = uzun / Math.max(gen, yuk);
    const w = gen * olcek;
    const h = yuk * olcek;
    return { sayfaGen: w + 2 * bosluk, sayfaYuk: h + 2 * bosluk, x: bosluk, y: bosluk, w, h };
  }
  let [pg, py] = KAGITLAR[kagit] || KAGITLAR.A4;
  const yatay = yon === 'yatay' || (yon === 'otomatik' && yatayGorsel);
  if (yatay) [pg, py] = [py, pg];
  const alanG = Math.max(1, pg - 2 * bosluk);
  const alanY = Math.max(1, py - 2 * bosluk);
  const olcek = Math.min(alanG / gen, alanY / yuk);
  const w = gen * olcek;
  const h = yuk * olcek;
  return { sayfaGen: pg, sayfaYuk: py, x: (pg - w) / 2, y: (py - h) / 2, w, h };
}

/** Kaliteye gore hedef piksel boyutu (hic buyutmez). */
export function hedefPiksel(gen, yuk, kalite = 'orijinal') {
  const maks = (KALITELER[kalite] || KALITELER.orijinal).maks;
  const uzun = Math.max(gen, yuk);
  if (!(uzun > maks)) return [gen, yuk];
  const o = maks / uzun;
  return [Math.max(1, Math.round(gen * o)), Math.max(1, Math.round(yuk * o))];
}

/**
 * Dosya oldugu gibi gomulebilir mi? Yalnizca orijinal kalitede, donme yoksa ve
 * EXIF yonu duzse (JPEG) ya da PNG ise.
 */
export function dogrudanGomulebilir({ bytes, kalite, derece }) {
  if (kalite !== 'orijinal' || ((derece % 360) + 360) % 360 !== 0) return false;
  if (jpegMi(bytes)) return exifYonu(bytes) === 1;
  return pngMi(bytes);
}

/** Dogal siralama: "foto2" "foto10"dan once gelir. */
export function dogalSirala(liste, anahtar = (x) => x.ad) {
  const c = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  return [...liste].sort((a, b) => c.compare(anahtar(a), anahtar(b)));
}
