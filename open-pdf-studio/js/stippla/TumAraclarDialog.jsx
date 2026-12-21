// Stippla Folio: Acrobat'taki "Tum araclar" sayfasinin karsiligi.
import { createSignal, For, Show } from 'solid-js';
import Dialog from '../solid/components/Dialog.jsx';
import { closeDialog, openDialog } from '../solid/stores/dialogStore.js';
import { noPdf } from '../core/state.js';
import { st } from './metinler.js';
import { ARACLAR, GRUPLAR, araclariSuz } from './araclar.js';
import { PENCERE as GP_PENCERE } from './birakma.js';
import './stippla.css';

export const TA_PENCERE = 'stippla-tum-araclar';

export async function araciCalistir(a) {
  if (a.komut === 'stippla:birlestir') { openDialog('merge-pdfs', { files: [], combineNew: true }); return; }
  if (a.stippla === 'gorsellerden-pdf') { openDialog(GP_PENCERE, {}); return; }
  if (a.stippla === 'ana-sayfa') {
    const { karsilamayiGoster } = await import('./KarsilamaEkrani.jsx');
    karsilamayiGoster();
    return;
  }
  const { voerSneltoetsUit, opdrachtVoorKnop } = await import('../core/keybindings/app-shortcuts.js');
  const id = a.komut || opdrachtVoorKnop({ id: a.dugme });
  const ok = await voerSneltoetsUit(id);
  if (!ok) console.warn('[stippla] arac calismadi:', a.ad, id);
}

export default function TumAraclarDialog() {
  const [sorgu, setSorgu] = createSignal('');
  const kapat = () => closeDialog(TA_PENCERE);
  const etiket = (a) => st(`ta.${a.ad}`);
  const suzulmus = () => araclariSuz(ARACLAR, sorgu(), etiket);

  async function tikla(a) {
    if (a.belge && noPdf()) return;
    kapat();
    await araciCalistir(a);
  }

  return (
    <Dialog title={st('ta.baslik')} dialogClass="stp-ta-dialog" bodyClass="stp-ta-govde" onClose={kapat}>
      <input
        class="stp-ta-ara"
        type="search"
        placeholder={st('ta.ara')}
        value={sorgu()}
        onInput={(e) => setSorgu(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const ilk = suzulmus().find((a) => !(a.belge && noPdf()));
            if (ilk) tikla(ilk);
          }
        }}
        ref={(el) => setTimeout(() => el?.focus(), 0)}
      />
      <For each={GRUPLAR}>
        {(g) => {
          const icindekiler = () => suzulmus().filter((a) => a.grup === g.id);
          return (
            <Show when={icindekiler().length}>
              <section class="stp-ta-grup">
                <h3>{st(`ta.g.${g.id}`)}</h3>
                <div class="stp-ta-izgara">
                  <For each={icindekiler()}>
                    {(a) => (
                      <button
                        class="stp-ta-arac"
                        disabled={a.belge && noPdf()}
                        title={a.belge && noPdf() ? st('ta.belgeGerekli') : etiket(a)}
                        onClick={() => tikla(a)}
                      >
                        <span class="stp-ta-ikon" style={{ background: g.renk }}>
                          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d={a.ikon} /></svg>
                        </span>
                        <span class="stp-ta-ad">{etiket(a)}</span>
                      </button>
                    )}
                  </For>
                </div>
              </section>
            </Show>
          );
        }}
      </For>
    </Dialog>
  );
}
