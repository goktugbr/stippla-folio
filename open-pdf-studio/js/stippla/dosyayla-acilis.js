// Folio bir dosyayla açıldığında (Gezgin'de PDF'e çift tıklama) karşılama ekranı
// hiç çizilmez; pencere mümkünse belge göründükten sonra ortaya çıkar.
import { createSignal } from 'solid-js';

const SINIF = 'stp-dosya-aciliyor';
const [aciliyor, setAciliyor] = createSignal(false);
/** Açılış dosyası yükleniyor: karşılama ekranı beklesin. */
export const dosyaAciliyor = aciliyor;

function ayarla(deger) {
  setAciliyor(deger);
  globalThis.document?.documentElement?.classList.toggle(SINIF, deger);
}

/** İlk çizimden önce: Folio dosyayla mı başlatıldı? `al` dosya listesini verir. */
export async function dosyaylaMi(al) {
  let var_ = false;
  try { const d = await al(); var_ = Array.isArray(d) && d.length > 0; } catch { /* normal açılış */ }
  ayarla(var_);
  return var_;
}

/** Yükleme bitti ya da olmadı: belge yoksa karşılama ekranı artık görünür. */
export const acilisBitti = () => ayarla(false);

/** İşi bekler, ama en çok `ms`: parola soran ya da yavaş dosya pencereyi geciktirmesin. */
export async function enCok(is, ms) {
  let z;
  await Promise.race([Promise.resolve(is).catch(() => {}), new Promise((r) => { z = setTimeout(r, ms); })]);
  clearTimeout(z);
}
