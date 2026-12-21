// Stippla Folio: başlık çubuğundaki düzenlenebilir hızlı araçlar.
import { createSignal, For, Show, onCleanup } from 'solid-js';
import { noPdf } from '../core/state.js';
import { openDialog } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { hizliAraclar, aracBul, cubugaEkleCikar, cubuktaTasi, varsayilanaDon } from './hizli-cubuk.js';
import { TA_PENCERE, araciCalistir } from './TumAraclarDialog.jsx';

// Belge yokken dugmeler `disabled` degil `aria-disabled` olur: devre disi dugme
// sag tik olayi vermez, menu acilmazdi.
export default function HizliCubuk() {
  const [menu, setMenu] = createSignal(null); // { ad, x, y }
  const kapat = () => setMenu(null);
  const disTik = () => kapat();
  window.addEventListener('pointerdown', disTik);
  onCleanup(() => window.removeEventListener('pointerdown', disTik));

  return (
    <>
      <div class="quick-access-separator"></div>
      <For each={hizliAraclar()}>
        {(ad) => {
          const a = aracBul(ad);
          return (
            <Show when={a}>
              <button class="quick-access-btn stp-hc-btn" title={st(`ta.${ad}`)}
                aria-disabled={!!(a.belge && noPdf())}
                onClick={() => { if (!(a.belge && noPdf())) araciCalistir(a); }}
                onContextMenu={(e) => { e.preventDefault(); setMenu({ ad, x: e.clientX, y: e.clientY }); }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d={a.ikon} /></svg>
              </button>
            </Show>
          );
        }}
      </For>
      <button class="quick-access-btn stp-hc-btn" title={st('hc.ozellestir')}
        onClick={() => openDialog(TA_PENCERE, { duzenle: true })}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 12h.01 M12 12h.01 M19 12h.01" /></svg>
      </button>
      <Show when={menu()}>
        <div class="stp-hc-menu" style={{ left: `${menu().x}px`, top: `${menu().y}px` }} onPointerDown={(e) => e.stopPropagation()}>
          <button onClick={() => { cubuktaTasi(menu().ad, -1); kapat(); }}>{st('hc.sola')}</button>
          <button onClick={() => { cubuktaTasi(menu().ad, 1); kapat(); }}>{st('hc.saga')}</button>
          <button onClick={() => { cubugaEkleCikar(menu().ad); kapat(); }}>{st('hc.kaldir')}</button>
          <hr />
          <button onClick={() => { kapat(); openDialog(TA_PENCERE, { duzenle: true }); }}>{st('hc.ozellestir')}</button>
          <button onClick={() => { varsayilanaDon(); kapat(); }}>{st('hc.varsayilan')}</button>
        </div>
      </Show>
    </>
  );
}
