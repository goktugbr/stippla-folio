// Panel başlıklarındaki daralt/genişlet düğmesi ve daraltılmış panelin dar şeridi.
// Sol panel ile özellikler panelinin durumu upstream'de zaten saklanır; araç
// paletlerininki burada, `stipplaDarPanel` tercihinde.
import { state } from '../core/state.js';
import { bewaarLayoutVoorkeur } from '../core/layout-voorkeur.js';
import { Cizgi, CIZIM } from './ikonlar.jsx';
import { st } from './metinler.js';

const TERCIH = 'stipplaDarPanel';
export const daraltilmis = (ad) => state.preferences[TERCIH]?.[ad] === true;
export const daralt = (ad, dar) => bewaarLayoutVoorkeur(TERCIH, { ...state.preferences[TERCIH], [ad]: !!dar });

/** Panelin durduğu kenara göre çizim: [açıkken, darken]. */
const CIZIMLER = {
  left: ['panelSolKapat', 'panelSolAc'],
  right: ['panelSagKapat', 'panelSagAc'],
  top: ['panelUstKapat', 'panelUstAc'],
  bottom: ['panelAltKapat', 'panelAltAc'],
};

/** p: kenar, dar, degistir(yeniDurum), id? */
export function DaraltDugmesi(p) {
  const ipucu = () => st(p.dar ? 'pd.genislet' : 'pd.daralt');
  return (
    <button type="button" class="stp-daralt" id={p.id} title={ipucu()} aria-label={ipucu()} aria-expanded={!p.dar}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); p.degistir(!p.dar); }}>
      <Cizgi d={CIZIM[CIZIMLER[p.kenar][p.dar ? 1 : 0]]} />
    </button>
  );
}

/** Daraltılmış panel: düğme ve panelin adı. Şeridin her yerine tıklamak açar. */
export function DarSerit(p) {
  return (
    <div class={`stp-dar stp-dar-${p.kenar}`} onClick={() => p.ac()}>
      <DaraltDugmesi kenar={p.kenar} dar={true} degistir={() => p.ac()} />
      <span class="stp-dar-ad">{p.baslik}</span>
    </div>
  );
}
