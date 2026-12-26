// Stippla Folio's own pages on GitHub. Folio sends nothing by itself: these
// addresses open in the browser of the user (core/extern-openen.js).
// Pure: no DOM, no app state.

export const REPO_URL = 'https://github.com/goktugbr/stippla-folio';
export const ISSUES_URL = `${REPO_URL}/issues`;
export const RELEASES_PAGE = `${REPO_URL}/releases`;

// Windows cuts off or refuses an address longer than about 2080 characters.
const MAX_URL = 2000;

const BASLIK = { bug: 'Bug', feature: 'Feature', general: 'Feedback' };

function govde({ category, message, version, os }) {
  return `${message}\n\n---\nCategory: ${BASLIK[category] || BASLIK.general}\nStippla Folio: ${version || '?'}\nOS: ${os || '?'}`;
}

function adres(baslik, metin) {
  return `${ISSUES_URL}/new?title=${encodeURIComponent(baslik)}&body=${encodeURIComponent(metin)}`;
}

/**
 * The page for a new public issue, filled in. `body` is the whole text;
 * `shortened` says that the address holds only the first part of the message.
 */
export function yeniKonu({ category, message, version, os }) {
  // Whole characters, so a cut never splits an emoji. A lone half of one
  // would make encodeURIComponent throw.
  const harfler = [...String(message || '').trim().toWellFormed()];
  const metin = harfler.join('');
  const ilk = [...metin.split(/\r?\n/)[0].trim()];
  const baslik = `[${BASLIK[category] || BASLIK.general}] ${ilk.length > 70 ? `${ilk.slice(0, 70).join('')}…` : ilk.join('')}`;
  const tam = govde({ category, message: metin, version, os });
  const url = adres(baslik, tam);
  if (url.length <= MAX_URL) return { url, body: tam, shortened: false };
  const kisa = (n) => adres(baslik, govde({ category, message: `${harfler.slice(0, n).join('')}…`, version, os }));
  let [alt, ust] = [0, harfler.length];
  while (alt < ust) {
    const orta = Math.ceil((alt + ust) / 2);
    if (kisa(orta).length <= MAX_URL) alt = orta; else ust = orta - 1;
  }
  return { url: kisa(alt), body: tam, shortened: true };
}
