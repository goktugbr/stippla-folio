// Stippla Studio ortak görünüm ayarı: Sistem / Koyu / Açık (stippla-brand/theme.md).
// Upstream'in tema altyapısını (state.preferences.theme + applyTheme) kullanır;
// Koyu ve Açık temaların renkleri stippla-tema.css'te ortak tokenlara eşlenir.
import { state } from '../core/state.js';
import { applyTheme, savePreferences } from '../core/preferences.js';
import { currentTheme } from '../solid/stores/ribbonStore.js';
import { isTauri, readBinaryFile, fileExists } from '../core/platform.js';
import { leesOpslag, schrijfOpslag } from '../core/opslag.js';
import { zetThemaAchtergrond } from '../pdf/pagina-achtergrond.js';
import './stippla-tema.css';
import './stippla-modern.css';

export const GORUNUMLER = ['system', 'dark', 'light'];
/** Kullanıcı Folio içinde bir görünüm seçtiyse Studio'nun ortak ayarı artık uygulanmaz. */
const SECILDI = 'stipplaGorunumSecildi';
/** Stippla Studio uygulamasının ortak ayar dosyası. */
export const STUDIO_TEMA = 'D:\\Stippla Studio\\theme.json';

/** Geçerli Stippla görünümü; diğer upstream temalardan biri seçiliyse null. */
export function gecerliGorunum() {
  const t = currentTheme();
  return GORUNUMLER.includes(t) ? t : null;
}

export function gorunumAyarla(mod, { elle = true } = {}) {
  if (!GORUNUMLER.includes(mod)) return;
  state.preferences.theme = mod;
  applyTheme(mod);
  savePreferences();
  if (elle) { try { schrijfOpslag(SECILDI, '1'); } catch { /* yok */ } }
}

/** theme.json içeriğinden modu çıkarır ({ "mode": "system" | "light" | "dark" }). */
export function studioModu(metin) {
  try {
    const m = JSON.parse(metin)?.mode;
    return GORUNUMLER.includes(m) ? m : null;
  } catch { return null; }
}

async function studioAyariniOku() {
  if (!isTauri()) return null;
  try {
    await window.__TAURI__.core.invoke('allow_fs_scope', { path: STUDIO_TEMA });
    if (!(await fileExists(STUDIO_TEMA))) return null;
    return studioModu(new TextDecoder().decode(await readBinaryFile(STUDIO_TEMA)));
  } catch { return null; }
}

// Koyu görünümde sayfanın çevresi de koyu olur (tuval CSS okumaz, rengi ona biz veririz).
function sayfaZemininiUygula() {
  const kok = document.documentElement;
  zetThemaAchtergrond(kok.dataset.theme === 'dark'
    ? getComputedStyle(kok).getPropertyValue('--theme-content-bg') : '');
}

/**
 * Açılışta bir kez (tercihler yüklendikten sonra): kullanıcı Folio'da görünüm
 * seçmediyse Stippla Studio'nun ortak ayarını, o da yoksa Sistem'i uygular.
 * Upstream'in eski varsayılanı ("default") da Sistem'e çevrilir.
 */
export async function stipplaGorunumBaslat() {
  sayfaZemininiUygula();
  new MutationObserver(sayfaZemininiUygula).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  let secildi = false;
  try { secildi = leesOpslag(SECILDI) === '1'; } catch { /* yok */ }
  if (secildi) return;
  const mod = (await studioAyariniOku()) || 'system';
  if (state.preferences.theme !== mod) gorunumAyarla(mod, { elle: false });
}
