// Dar pencere: belgeye yer kalmayınca yan paneller kendiliğinden daralır, yer
// açılınca geri gelir. Bu yalnız pencere genişliğine bağlı geçici bir durumdur;
// kullanıcının kayıtlı yerleşimine (daraltma seçimleri, görüntüleyici) yazılmaz.
import { createSignal, createEffect, onCleanup } from 'solid-js';
import { goruntuleyiciAcik } from './goruntuleyici.js';
import { UI_SCHAAL_EVENT } from '../core/ui-scale.js';
import { daralacaklar, SIRA } from './dar-pencere-mantik.js';

const [dar, setDar] = createSignal([], { equals: (a, b) => a.length === b.length && a.every((x) => b.includes(x)) });
let istenen = [];
let olc = () => {};

/** Panel şu an yer olmadığı için mi dar? */
export const kendiligindenDar = (ad) => dar().includes(ad);

/** Kullanıcı paneli açıkça açtı: dar pencerede de açık kalır, yer sıradakinden alınır. */
export function panelIstendi(ad) {
  istenen = [...istenen.filter((x) => x !== ad), ad];
  setDar(dar().filter((x) => x !== ad));
  queueMicrotask(() => olc());
}

const PANELLER = {
  palet: { sec: '.sp-docked, .stp-dar[data-panel="palet"]', genis: 220 },
  ozellik: { sec: '.properties-panel-outer', genis: 300 },
  cizim: { sec: '.tp-docked:not(.tp-ext), .stp-dar[data-panel="cizim"]', genis: 84 },
  sol: { sec: '#left-panel', genis: 204 },
};
const SERIT = 32;

/** `.content` ölçülür, paneller buna göre daralır ya da açılır. App içinde bir kez çağrılır. */
export function darPencereBaslat(icerik) {
  // Son görülen açık genişlik: dar panelin açılınca ne kadar yer isteyeceği.
  const genisler = new Map();
  let sira = 0;
  let surukleme = false;

  olc = () => {
    if (!icerik.isConnected || !icerik.clientWidth || goruntuleyiciAcik()) return;
    let alan = icerik.clientWidth;
    const paneller = {};
    const gizli = [];
    for (const el of icerik.children) {
      if (el.matches('.main-view')) continue;
      const ad = SIRA.find((a) => el.matches(PANELLER[a].sec));
      if (!ad) {
        // Sol panelin tutamağı panelle birlikte sayılır.
        if (el.id !== 'left-panel-resize') alan -= el.offsetWidth;
        continue;
      }
      const kucuk = el.matches('.stp-dar, .collapsed');
      if (!el.offsetWidth) { if (dar().includes(ad)) gizli.push(ad); continue; }
      const tutamak = ad === 'sol' ? document.getElementById('left-panel-resize')?.offsetWidth || 0 : 0;
      if (!kucuk) genisler.set(ad, el.offsetWidth + tutamak);
      else if (!dar().includes(ad)) { alan -= el.offsetWidth; continue; } // kullanıcı daralttı
      paneller[ad] = { genis: genisler.get(ad) ?? PANELLER[ad].genis, dar: SERIT };
    }
    const sonuc = daralacaklar({ alan, paneller, onceki: dar(), istenen });
    if (sonuc.rahat) istenen = [];
    setDar([...sonuc.dar, ...gizli]);
  };
  const sonra = () => { if (!sira) sira = requestAnimationFrame(() => { sira = 0; olc(); }); };

  // Panel kenarı sürüklenirken daralma yok; bırakınca ölçülür ve o panel istenmiş sayılır.
  const bas = (e) => {
    const t = e.target.closest?.('.panel-resize-handle, .sp-docked > .sp-resize-handle');
    if (!t) return;
    surukleme = true;
    const ad = t.id === 'left-panel-resize' ? 'sol' : t.closest('.sp-docked') ? 'palet' : 'ozellik';
    istenen = [...istenen.filter((x) => x !== ad), ad];
  };
  const birak = () => { if (surukleme) { surukleme = false; sonra(); } };
  const olcekDegisti = () => { genisler.clear(); sonra(); };

  // Pencere: çizimden önce, aynı karede. Belge alanı (panel açıldı/kapandı): sonraki karede.
  const pencere = new ResizeObserver(() => olc());
  const belge = new ResizeObserver(() => { if (!surukleme) sonra(); });
  pencere.observe(icerik);
  belge.observe(icerik.querySelector('.main-view'));
  document.addEventListener('mousedown', bas, true);
  document.addEventListener('mouseup', birak, true);
  window.addEventListener(UI_SCHAAL_EVENT, olcekDegisti);
  createEffect(() => { if (!goruntuleyiciAcik()) queueMicrotask(() => olc()); });
  onCleanup(() => {
    pencere.disconnect(); belge.disconnect(); cancelAnimationFrame(sira); olc = () => {};
    document.removeEventListener('mousedown', bas, true);
    document.removeEventListener('mouseup', birak, true);
    window.removeEventListener(UI_SCHAAL_EVENT, olcekDegisti);
  });
}
