// Stippla Folio: başlık çubuğundaki düzenlenebilir hızlı araçlar.
import { createSignal, createEffect, For, Show, onMount, onCleanup } from 'solid-js';
import { state, noPdf } from '../core/state.js';
import { openDialog } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { hizliAraclar, aracBul, cubugaEkleCikar, cubuktaTasi, varsayilanaDon } from './hizli-cubuk.js';
import { cubuguYerlestir } from './baslik-tasma.js';
import { UI_SCHAAL_EVENT } from '../core/ui-scale.js';
import { TA_PENCERE, araciCalistir } from './TumAraclarDialog.jsx';

// Belge yokken dugmeler `disabled` degil `aria-disabled` olur: devre disi dugme
// sag tik olayi vermez, menu acilmazdi.
export default function HizliCubuk() {
  const [menu, setMenu] = createSignal(null); // { ad, x, y }
  // Sığmayan düğmeler "..." menüsünde; menü satırı gizli düğmenin kendisine basar.
  const [tasan, setTasan] = createSignal([]);
  const [tasmaMenu, setTasmaMenu] = createSignal(null); // { sag, y }
  let tum;
  let sira = 0;
  const yerlestir = () => {
    if (sira) return;
    sira = requestAnimationFrame(() => {
      sira = 0;
      if (!tum?.isConnected) return;
      const yeni = cubuguYerlestir(tum.parentElement, tum);
      setTasan(yeni);
      if (!yeni.length) setTasmaMenu(null);
    });
  };
  onMount(() => {
    const g = new ResizeObserver(yerlestir);
    g.observe(tum.closest('.title-bar'));
    window.addEventListener(UI_SCHAAL_EVENT, yerlestir);
    onCleanup(() => { g.disconnect(); cancelAnimationFrame(sira); window.removeEventListener(UI_SCHAAL_EVENT, yerlestir); });
  });
  // Araç listesi ya da dosya adı değişince yeniden ölç.
  createEffect(() => { hizliAraclar(); const d = state.documents[state.activeDocumentIndex]; void [d?.fileName, d?.modified]; yerlestir(); });
  const kapaliMi = (d) => d.disabled || d.getAttribute('aria-disabled') === 'true';
  const ozellestir = () => openDialog(TA_PENCERE, { duzenle: true });
  const tumTik = (e) => {
    if (!tasan().length) { ozellestir(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    setTasmaMenu(tasmaMenu() ? null : { x: Math.max(8, Math.min(r.left, window.innerWidth - 268)), y: r.bottom + 6 });
  };
  const kapat = () => { setMenu(null); setTasmaMenu(null); };
  const esc = (e) => { if (e.key === 'Escape') kapat(); };
  const disTik = () => kapat();
  window.addEventListener('pointerdown', disTik);
  window.addEventListener('keydown', esc);
  onCleanup(() => { window.removeEventListener('pointerdown', disTik); window.removeEventListener('keydown', esc); });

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
      <button class="quick-access-btn stp-hc-btn" ref={tum}
        title={st(tasan().length ? 'hc.dahaFazla' : 'hc.ozellestir')} aria-haspopup={tasan().length ? 'menu' : undefined}
        onPointerDown={(e) => e.stopPropagation()} onClick={tumTik}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 12h.01 M12 12h.01 M19 12h.01" /></svg>
      </button>
      <Show when={tasmaMenu()}>
        <div class="stp-hc-menu" style={{ left: `${tasmaMenu().x}px`, top: `${tasmaMenu().y}px`, 'max-width': '260px' }} onPointerDown={(e) => e.stopPropagation()}>
          <For each={tasan()}>
            {(d) => (
              <button class="stp-hc-satir" disabled={kapaliMi(d)} onClick={() => { kapat(); d.click(); }}>
                <span style="display:flex" innerHTML={d.querySelector('svg')?.outerHTML || ''} />{d.title}
              </button>
            )}
          </For>
          <hr />
          <button onClick={() => { kapat(); ozellestir(); }}>{st('hc.ozellestir')}</button>
        </div>
      </Show>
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
