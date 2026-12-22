// Stippla Studio ortak görünüm ayarı: Sistem / Koyu / Açık (stippla-brand/theme.md).
// Upstream'in tema altyapısını (state.preferences.theme + applyTheme) kullanır;
// Koyu ve Açık temaların renkleri stippla-tema.css'te ortak tokenlara eşlenir.
import { state } from '../core/state.js';
import { applyTheme, savePreferences } from '../core/preferences.js';
import { currentTheme } from '../solid/stores/ribbonStore.js';
import { studioAyari, secimKaydi } from './studio-ayari.js';
import { kullaniciSecti } from './dil-mantik.js';
import { zetThemaAchtergrond } from '../pdf/pagina-achtergrond.js';
import { pencereZemini } from './acilis.js';
import './stippla-tema.css';
import './stippla-modern.css';

export const GORUNUMLER = ['system', 'light', 'dark'];
/** Kullanıcı Folio içinde bir görünüm seçtiyse Studio'nun ortak ayarı artık uygulanmaz. */
const kayit = secimKaydi('stipplaGorunum');

/** Geçerli Stippla görünümü; diğer upstream temalardan biri seçiliyse null. */
export function gecerliGorunum() {
  const t = currentTheme();
  return GORUNUMLER.includes(t) ? t : null;
}

/** Görünüm elle seçildi (karşılama ekranı, şerit ya da Ayarlar). */
export function gorunumSecildi() {
  kayit.isaretle(true);
}

export function gorunumAyarla(mod, { elle = true } = {}) {
  if (!GORUNUMLER.includes(mod)) return;
  state.preferences.theme = mod;
  applyTheme(mod);
  savePreferences();
  if (elle) gorunumSecildi();
}

/** theme.json içeriğinden modu çıkarır ({ "mode": "system" | "light" | "dark" }). */
export function studioModu(metin) {
  try {
    const m = JSON.parse(metin)?.mode;
    return GORUNUMLER.includes(m) ? m : null;
  } catch { return null; }
}

// Koyu görünümde sayfanın çevresi de koyu olur (tuval CSS okumaz, rengi ona biz veririz).
function sayfaZemininiUygula() {
  const kok = document.documentElement;
  zetThemaAchtergrond(kok.dataset.theme === 'dark'
    ? getComputedStyle(kok).getPropertyValue('--theme-content-bg') : '');
  pencereZemini(kok.dataset.theme === 'dark');
}

/**
 * Açılışta bir kez (tercihler yüklendikten sonra): kullanıcı Folio'da görünüm
 * seçmediyse Stippla Studio'nun ortak ayarını, o da yoksa Sistem'i uygular.
 * Upstream'in eski varsayılanı ("default") da Sistem'e çevrilir.
 */
export async function stipplaGorunumBaslat() {
  sayfaZemininiUygula();
  new MutationObserver(sayfaZemininiUygula).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // 'default' upstream'in, 'system' bizim varsayılanımızdır; ikisi de seçim sayılmaz.
  if (kullaniciSecti({
    kayitli: state.preferences.theme, bayrak: kayit.secildi(), uygulanan: kayit.uygulanan(),
    secilmemis: (t) => t === 'default' || (t === 'system' && !kayit.secildi() && !kayit.uygulanan()),
  })) {
    kayit.isaretle(true);
    return;
  }
  const mod = (await studioAyari('theme.json', studioModu)) || 'system';
  kayit.isaretle(false);
  kayit.uygulandi(mod);
  if (state.preferences.theme !== mod) gorunumAyarla(mod, { elle: false });
}
