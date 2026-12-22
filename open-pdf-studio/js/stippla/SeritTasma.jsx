// Şerit sekmeleri hep tek satırda: sığmayanlar sondaki "..." menüsüne geçer,
// etkin sekme her zaman görünür. Gizli sekme DOM'da kalır; menü ona basar.
import { createSignal, createEffect, For, Show, onMount, onCleanup } from 'solid-js';
import { verdeelTabbladen, MEER_KNOP_BREEDTE } from '../solid/components/ribbon/ribbon-toetsenbord.js';
import { naLettertypen } from '../solid/components/ribbon/na-lettertypen.js';
import { UI_SCHAAL_EVENT } from '../core/ui-scale.js';
import { useTranslation } from '../i18n/useTranslation.js';

/** p: aktif() = etkin sekmenin kimliği */
export default function SeritTasma(p) {
  const { t } = useTranslation('ribbon');
  const [tasan, setTasan] = createSignal([]);
  const [menu, setMenu] = createSignal(null); // { x, y }
  let dugme;
  let menuEl;

  const yerlestir = () => {
    const serit = dugme?.parentElement;
    if (!serit?.clientWidth) return;
    const cocuk = [...serit.children];
    for (const e of cocuk) e.removeAttribute('data-tasti');
    const sekmeler = cocuk.filter((e) => e.matches('.ribbon-tab'));
    const stil = getComputedStyle(serit);
    const ara = Number.parseFloat(stil.columnGap) || 0;
    const boy = (e) => { const s = getComputedStyle(e); return e.offsetWidth + (Number.parseFloat(s.marginLeft) || 0) + (Number.parseFloat(s.marginRight) || 0) + ara; };
    let alan = serit.clientWidth - Number.parseFloat(stil.paddingLeft) - Number.parseFloat(stil.paddingRight) + ara;
    for (const e of cocuk) {
      if (e.matches('.ribbon-ext-tabs')) {
        // Eklenti sekmeleri kendi menüsüne sığar; etkin olanı ve düğmesi için yer kalır.
        const etkin = e.querySelector('.ribbon-tab.active');
        alan -= Math.min(e.scrollWidth, (etkin?.offsetWidth || 0) + MEER_KNOP_BREEDTE) + ara;
      } else if (e.matches('.ribbon-tab-separator')) alan -= boy(e);
      else if (e.matches('.ribbon-collapse-toggle')) alan -= e.offsetWidth + ara;
    }
    const boylar = sekmeler.map((e) => Math.ceil(e.getBoundingClientRect().width) + ara);
    const sigar = boylar.reduce((a, b) => a + b, 0) <= alan;
    const etkin = sekmeler.findIndex((e) => e.dataset.tab === p.aktif());
    // Ortak hesap 26 px'lik düğmeye göre; buradaki düğmenin fazlası düşülür.
    const fazla = sigar ? 0 : 30 + ara - MEER_KNOP_BREEDTE;
    const gizli = verdeelTabbladen(boylar, alan - fazla, etkin).verborgen.map((i) => sekmeler[i]);
    for (const e of gizli) e.setAttribute('data-tasti', '');
    dugme.toggleAttribute('data-bos', !gizli.length);
    if (gizli.length !== tasan().length || gizli.some((e, i) => e !== tasan()[i])) { setTasan(gizli); setMenu(null); }
  };

  createEffect(() => { p.aktif(); yerlestir(); });
  onMount(() => {
    const serit = dugme.parentElement;
    const boyut = new ResizeObserver(yerlestir);
    boyut.observe(serit);
    // Dil, bağlam sekmeleri ve eklenti sekmeleri: içerik değişince yeniden ölç.
    const icerik = new MutationObserver(yerlestir);
    icerik.observe(serit, { childList: true, subtree: true, characterData: true });
    window.addEventListener(UI_SCHAAL_EVENT, yerlestir);
    const yaziBirak = naLettertypen(yerlestir);
    const kapat = (e) => { if (menu() && !menuEl?.contains(e.target) && !dugme.contains(e.target)) setMenu(null); };
    document.addEventListener('pointerdown', kapat, true);
    onCleanup(() => {
      boyut.disconnect(); icerik.disconnect(); yaziBirak();
      window.removeEventListener(UI_SCHAAL_EVENT, yerlestir);
      document.removeEventListener('pointerdown', kapat, true);
    });
  });

  const ac = () => {
    if (menu()) { setMenu(null); return; }
    const r = dugme.getBoundingClientRect();
    setMenu({ x: r.left, y: r.bottom + 4 });
    // Menü pencereden taşmasın; genişliği dile göre değişir.
    setMenu({ x: Math.max(8, Math.min(r.right - menuEl.offsetWidth, window.innerWidth - menuEl.offsetWidth - 8)), y: r.bottom + 4 });
    menuEl.querySelector('button')?.focus();
  };
  const tus = (e) => {
    const s = [...menuEl.querySelectorAll('button')];
    const i = s.indexOf(document.activeElement);
    if (e.key === 'Escape' || e.key === 'Tab') { setMenu(null); dugme.focus(); }
    else if (e.key === 'ArrowDown') s[(i + 1) % s.length]?.focus();
    else if (e.key === 'ArrowUp') s[(i - 1 + s.length) % s.length]?.focus();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <>
      <button type="button" class="stp-serit-diger" data-bos="" ref={dugme} title={t('common.moreTabs')} aria-label={t('common.moreTabs')}
        aria-haspopup="menu" aria-expanded={!!menu()} onClick={ac}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h.01 M12 12h.01 M19 12h.01" /></svg>
      </button>
      <Show when={menu()}>
        <div class="stp-hc-menu" role="menu" ref={menuEl} style={{ left: `${menu().x}px`, top: `${menu().y}px` }} onKeyDown={tus}>
          <For each={tasan()}>
            {(e) => <button type="button" role="menuitem" onClick={() => { setMenu(null); e.click(); }}>{e.textContent}</button>}
          </For>
        </div>
      </Show>
    </>
  );
}
