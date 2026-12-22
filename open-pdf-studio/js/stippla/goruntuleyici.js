// Görüntüleyici modu: yan paneller ve şeridin içeriği gizlenir, Folio sade bir
// PDF görüntüleyici gibi görünür. Panellerin kendi durumuna dokunulmaz (yalnız
// CSS ile gizlenirler, duzen.css), bu yüzden kapatınca önceki yerleşim aynen döner.
import { createSignal } from 'solid-js';
import { state } from '../core/state.js';
import { bewaarLayoutVoorkeur } from '../core/layout-voorkeur.js';

const TERCIH = 'stipplaGoruntuleyici';
const SINIF = 'stp-goruntuleyici';
const [acik, setAcik] = createSignal(false);
// Moddayken şerit oku ile şeridi geri açmak yalnız o oturumluk bir seçimdir.
const [serit, setSerit] = createSignal(false);

export const goruntuleyiciAcik = acik;
/** Moddayken şerit yalnız sekmelerden mi oluşuyor? */
export const seritGizli = () => acik() && !serit();
export const seridiGoster = (goster) => setSerit(!!goster);

function uygula(deger) {
  setSerit(false);
  setAcik(deger);
  globalThis.document?.documentElement?.classList.toggle(SINIF, deger);
}

/** Açılışta, ilk çizimden önce: son durum. */
export function goruntuleyiciBaslat() {
  uygula(state.preferences?.[TERCIH] === true);
}

export function goruntuleyiciDegistir(deger = !acik()) {
  if (!!deger === acik()) return;
  uygula(!!deger);
  bewaarLayoutVoorkeur(TERCIH, !!deger);
}

/**
 * Kullanıcı bir paneli açıkça istedi (F8, F12, Görünüm sekmesi): moddan çıkılır.
 * Moddaysa true döner; çağıran, zaten açık olan paneli o zaman kapatmaz.
 */
export function goruntuleyicidenCik() {
  if (!acik()) return false;
  goruntuleyiciDegistir(false);
  return true;
}
