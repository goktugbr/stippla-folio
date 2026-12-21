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
