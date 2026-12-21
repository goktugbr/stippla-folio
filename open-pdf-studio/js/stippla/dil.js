// Stippla Folio: varsayilan arayuz dili Turkce.
// Upstream'in varsayilani 'auto' (Windows dili). Kullanici hic dil secmediyse
// bir kez Turkce'ye cevrilir; sonradan secilen dil ('auto' dahil) korunur.
import { leesOpslag, schrijfOpslag } from '../core/opslag.js';

const UYGULANDI = 'stipplaDilUygulandi';
export const VARSAYILAN_DIL = 'tr';

/** Uygulanacak dil; degismeyecekse null. */
export function varsayilanDil(kayitli, uygulandi) {
  if (uygulandi) return null;
  return !kayitli || kayitli === 'auto' ? VARSAYILAN_DIL : null;
}

/** Acilista, tercihler yuklendikten sonra bir kez. */
export async function stipplaDilBaslat() {
  const { state } = await import('../core/state.js');
  const dil = varsayilanDil(state.preferences.language, leesOpslag(UYGULANDI) === '1');
  if (dil) {
    const { savePreferences } = await import('../core/preferences.js');
    state.preferences.language = dil;
    savePreferences();
  }
  try { schrijfOpslag(UYGULANDI, '1'); } catch { /* yok */ }
}
