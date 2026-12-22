// Stippla Folio arayüz dili: English / Türkçe / Deutsch, varsayılan English.
// Kullanıcı Folio'da dil seçmediyse Stippla Studio'nun ortak ayarı
// (language.json, bkz. studio-ayari.js) uygulanır.
import { state } from '../core/state.js';
import { savePreferences } from '../core/preferences.js';
import { changeLanguage } from '../i18n/useTranslation.js';
import { studioAyari, secimKaydi } from './studio-ayari.js';
import { DILLER, VARSAYILAN_DIL, studioDili, kullaniciSecti } from './dil-mantik.js';

const kayit = secimKaydi('stipplaDil');

/** Ayarlar'da dil değişince: geçerli bir dil kalıcı seçimdir, 'auto' (sıfırlama) değildir. */
export function dilSecildi(dil) {
  kayit.isaretle(DILLER.includes(dil));
}

/** Açılışta, tercihler yüklendikten sonra ve ilk çizimden önce. */
export async function stipplaDilBaslat() {
  const kayitli = state.preferences.language;
  if (kullaniciSecti({
    kayitli, bayrak: kayit.secildi(), uygulanan: kayit.uygulanan(), secilmemis: (d) => !DILLER.includes(d),
  })) {
    kayit.isaretle(true);
    // loadPreferences dili beklemeden değiştirir; ilk çizimden önce hazır olsun.
    await changeLanguage(kayitli);
    return;
  }
  const dil = (await studioAyari('language.json', studioDili)) || VARSAYILAN_DIL;
  kayit.isaretle(false);
  kayit.uygulandi(dil);
  if (kayitli !== dil) {
    state.preferences.language = dil;
    savePreferences();
  }
  await changeLanguage(dil);
}
