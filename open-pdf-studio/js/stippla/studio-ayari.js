// Stippla Studio'nun tüm uygulamalar için ortak ayar dosyaları
// (theme.json, language.json). Folio'da elle yapılan seçim bunlardan önce gelir.
import { isTauri, readBinaryFile, fileExists } from '../core/platform.js';
import { leesOpslag, schrijfOpslag, verwijderOpslag } from '../core/opslag.js';

const KLASOR = 'D:\\Stippla Studio\\';

/** Dosyadaki değer `gecerli` listesindeyse o, değilse (dosya yok, bozuk) null. */
export async function studioAyari(dosya, ayikla) {
  if (!isTauri()) return null;
  try {
    const yol = KLASOR + dosya;
    await window.__TAURI__.core.invoke('allow_fs_scope', { path: yol });
    if (!(await fileExists(yol))) return null;
    return ayikla(new TextDecoder().decode(await readBinaryFile(yol)));
  } catch { return null; }
}

/**
 * Bir ayarın "kullanıcı mı seçti, yoksa biz mi uyguladık" kaydı.
 * `ad`: opslag anahtarı öneki (ör. 'stipplaDil').
 */
export function secimKaydi(ad) {
  const oku = (k) => { try { return leesOpslag(ad + k); } catch { return null; } };
  const yaz = (k, v) => { try { v === null ? verwijderOpslag(ad + k) : schrijfOpslag(ad + k, v); } catch { /* yok */ } };
  return {
    secildi: () => oku('Secildi') === '1',
    isaretle: (evet) => yaz('Secildi', evet ? '1' : null),
    uygulanan: () => oku('Uygulanan'),
    uygulandi: (deger) => yaz('Uygulanan', deger),
  };
}
