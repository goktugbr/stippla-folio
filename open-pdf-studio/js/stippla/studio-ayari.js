// Stippla Studio'nun tüm uygulamalar için ortak ayar dosyaları
// (theme.json, language.json). Folio'da elle yapılan seçim bunlardan önce gelir.
import { isTauri, readBinaryFile, fileExists } from '../core/platform.js';
import { state } from '../core/state.js';
import { savePreferences } from '../core/preferences.js';
import { secimDefteri } from './dil-mantik.js';
import { leesOpslag, schrijfOpslag, verwijderOpslag } from '../core/opslag.js';

let klasor;
/** Ortak klasör ya da null; exe'nin üstü, sonra kayıt defteri (stippla_studio.rs). */
const studioKlasoru = () => (klasor ??= window.__TAURI__.core.invoke('stippla_studio_klasoru'));

/** Dosyadaki değer `gecerli` listesindeyse o, değilse (dosya yok, bozuk) null. */
export async function studioAyari(dosya, ayikla) {
  if (!isTauri()) return null;
  try {
    const kok = await studioKlasoru();
    if (!kok) return null;
    const yol = `${kok.replace(/[\\/]+$/, '')}\\${dosya}`;
    await window.__TAURI__.core.invoke('allow_fs_scope', { path: yol });
    if (!(await fileExists(yol))) return null;
    return ayikla(new TextDecoder().decode(await readBinaryFile(yol)));
  } catch { return null; }
}

/**
 * Bir ayarın "kullanıcı mı seçti, yoksa biz mi uyguladık" kaydı.
 * `ad`: anahtar öneki (ör. 'stipplaDil'). Asıl kayıt preferences.json'dadır;
 * tarayıcı deposu silinse de seçim ile uygulanan değer karışmaz. Depo eski
 * sürümlerin kaydı için okunur ve eşit tutulur.
 */
export const secimKaydi = (ad) => secimDefteri(ad, {
  tercihler: () => state.preferences,
  kaydet: savePreferences,
  oku: (k) => { try { return leesOpslag(k); } catch { return null; } },
  yaz: (k, v) => { try { v === null ? verwijderOpslag(k) : schrijfOpslag(k, v); } catch { /* yok */ } },
});
