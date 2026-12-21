// Stippla Folio: pencereye birakilan gorseller.
// Birden fazla gorsel ya da acik belge yokken birakilan gorsel, tek tek
// sekmeler yerine "Gorsellerden PDF" penceresini acar. Pencere aciksa
// gorseller ona eklenir. Tek bir gorsel acik bir PDF'ye birakilirsa upstream
// davranisi (sayfaya yerlestirme) korunur.
import { gorselMi } from './gorsellerden-pdf-mantik.js';

export const OLAY = 'stippla:gorsel-ekle';
export const PENCERE = 'stippla-gorsellerden-pdf';

/** @param {Array<string|File>} ogeler yollar (masaustu) veya File nesneleri (tarayici) */
export async function gorselBirakmasiniYakala(ogeler, { belgeAcik }) {
  const liste = Array.from(ogeler || []);
  const ad = (o) => (typeof o === 'string' ? o : o?.name || '');
  const gorseller = liste.filter((o) => gorselMi(ad(o)));
  if (!gorseller.length || gorseller.length !== liste.length) return false;
  const { getDialogs, openDialog } = await import('../solid/stores/dialogStore.js');
  if (getDialogs().some((d) => d.name === PENCERE)) {
    window.dispatchEvent(new CustomEvent(OLAY, { detail: { ogeler: gorseller } }));
    return true;
  }
  if (gorseller.length === 1 && belgeAcik) return false;
  openDialog(PENCERE, { ogeler: gorseller });
  return true;
}
