// Dil seçimi kuralları (saf mantık; testi dil-mantik.test.mjs).
export const DILLER = ['en', 'tr', 'de'];
export const VARSAYILAN_DIL = 'en';

/** language.json içeriğinden dili çıkarır ({ "language": "en" | "tr" | "de" }). */
export function studioDili(metin) {
  try {
    const d = JSON.parse(metin.replace(/^\uFEFF/, ''))?.language;
    return DILLER.includes(d) ? d : null;
  } catch { return null; }
}

/**
 * Kayıtlı değeri kullanıcı mı seçti? Bayrak varsa evet; yoksa geçerli bir
 * değer bizim en son uyguladığımızdan farklıysa kullanıcının seçimidir.
 */
export function kullaniciSecti({ kayitli, bayrak, uygulanan, secilmemis }) {
  if (!kayitli || secilmemis(kayitli)) return false;
  return bayrak || kayitli !== uygulanan;
}

/**
 * Seçim kaydı: `<ad>Secildi` (kullanıcı seçti) ve `<ad>Uygulanan` (bizim en son
 * uyguladığımız değer). Önce tercihler dosyası, orada yoksa eski depo okunur.
 */
export function secimDefteri(ad, { tercihler, kaydet, oku, yaz }) {
  const S = `${ad}Secildi`;
  const U = `${ad}Uygulanan`;
  const secildi = () => { const v = tercihler()[S]; return typeof v === 'boolean' ? v : oku(S) === '1'; };
  const uygulanan = () => { const v = tercihler()[U]; return typeof v === 'string' ? v : oku(U); };
  const koy = (k, v) => {
    if (tercihler()[k] === v) return;
    tercihler()[k] = v;
    kaydet();
  };
  return {
    secildi,
    uygulanan,
    isaretle(evet) { yaz(S, evet ? '1' : null); koy(S, !!evet); },
    uygulandi(deger) { yaz(U, deger); koy(U, deger); },
  };
}
