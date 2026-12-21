// Stippla Folio: Stippla Studio karsilama ekrani (Photoshop / AutoCAD baslangic
// sayfasi gibi). Acik belge yokken tum calisma alaninin ustunde durur:
// hizli islemler, surukle-birak alani ve son dosyalar.
import { createSignal, createMemo, createResource, For, Show, onMount, onCleanup } from 'solid-js';
import { state } from '../core/state.js';
import { openDialog } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { PENCERE as GP_PENCERE } from './birakma.js';
import { TA_PENCERE } from './TumAraclarDialog.jsx';
import { sonDosyalariGrupla, goreliZaman, klasorAdi, dosyaTuru } from './karsilama-mantik.js';
import { onizlemeAl } from './onizleme.js';
import './stippla.css';

const [gizli, setGizli] = createSignal(false);
/** Karsilama ekranini yeniden gosterir (Tum araclar > Ana sayfa). */
export function karsilamayiGoster() { setGizli(false); }

const IKON = {
  ac: 'M3 7h6l2 2h10v10H3z',
  yeni: 'M6 3h8l4 4v14H6z M14 3v4h4 M12 11v6 M9 14h6',
  gorsel: 'M4 5h16v14H4z M8 10a1.5 1.5 0 100-.01 M20 15l-5-5-8 9',
  birlestir: 'M4 4h7v9H4z M13 11h7v9h-7z M11 8h4v3',
  tara: 'M3 14h18v5H3z M6 14V5h9l3 3v6',
  karsilastir: 'M3 4h8v16H3z M13 4h8v16h-8z M11 12h2',
  araclar: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  dwg: 'M4 4h16v16H4z M8 16l4-8 4 8 M9.5 13h5',
  pin: 'M9 3h6l-1 6 3 3H7l3-3z M12 12v9',
};

function Ikon(p) {
  return (
    <svg viewBox="0 0 24 24" width={p.boyut || 22} height={p.boyut || 22} fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
  );
}

export default function KarsilamaEkrani() {
  const [sonlar, setSonlar] = createSignal([]);
  const [ara, setAra] = createSignal('');
  const [sekme, setSekme] = createSignal('ana');
  const [surukleniyor, setSurukleniyor] = createSignal(false);
  const [surum, setSurum] = createSignal('');
  let tauriBirak = null;

  async function yenile() {
    const { getRecentFiles } = await import('../mobile/recent-files.js');
    setSonlar(getRecentFiles());
  }
  onMount(async () => {
    yenile();
    // Belge kapaninca liste guncel olsun.
    window.addEventListener('focus', yenile);
    try {
      const { getAppVersion } = await import('../core/platform.js');
      setSurum((await getAppVersion()) || '');
    } catch { /* yok */ }
    // Masaustunde dosya surukleme HTML olayi vermez; kabugun olayini dinle.
    try {
      const w = window.__TAURI__?.webviewWindow?.getCurrentWebviewWindow?.();
      if (w) {
        tauriBirak = await w.onDragDropEvent((e) => {
          const t = e.payload.type;
          if (t === 'enter' || t === 'over') setSurukleniyor(true);
          else setSurukleniyor(false);
        });
      }
    } catch { /* tarayici */ }
  });
  onCleanup(() => { window.removeEventListener('focus', yenile); tauriBirak?.(); });

  const gorunur = () => !gizli() && (state.documents?.length || 0) === 0;
  const gruplar = createMemo(() => sonDosyalariGrupla(sonlar(), ara(), Date.now()));

  async function ac() {
    const { openPDFFile } = await import('../pdf/loader.js');
    await openPDFFile();
  }
  async function yeni() {
    const { voerSneltoetsUit } = await import('../core/keybindings/app-shortcuts.js');
    await voerSneltoetsUit('file.new');
  }
  async function sonuAc(f) {
    const { isTauri, fileExists } = await import('../core/platform.js');
    const { removeRecentFile } = await import('../mobile/recent-files.js');
    if (isTauri()) {
      try {
        await window.__TAURI__.core.invoke('allow_fs_scope', { path: f.path });
        if (!(await fileExists(f.path))) { removeRecentFile(f.path); yenile(); return; }
      } catch { /* yine de dene */ }
    }
    const tur = dosyaTuru(f.path);
    if (tur === 'dwg') {
      const { openAlsCadTekening } = await import('../pdf/cad-import.js');
      await openAlsCadTekening(f.path);
      return;
    }
    const { createTab } = await import('../ui/chrome/tabs.js');
    const { loadPDFIfNeeded } = await import('../pdf/loader.js');
    const { index } = createTab(f.path);
    await loadPDFIfNeeded(f.path, index);
  }
  async function sabitle(e, f) {
    e.stopPropagation();
    const m = await import('../mobile/recent-files.js');
    if (f.pinned) m.unpinRecentFile(f.path); else m.pinRecentFile(f.path);
    yenile();
  }
  async function listedenKaldir(e, f) {
    e.stopPropagation();
    const { removeRecentFile } = await import('../mobile/recent-files.js');
    removeRecentFile(f.path);
    yenile();
  }

  const hizli = [
    { ad: 'k.ac', ikon: IKON.ac, renk: '#c8102e', is: ac, ana: true },
    { ad: 'k.yeni', ikon: IKON.yeni, renk: '#d7373f', is: yeni },
    { ad: 'k.gorsel', ikon: IKON.gorsel, renk: '#e68619', is: () => openDialog(GP_PENCERE, {}) },
    { ad: 'k.birlestir', ikon: IKON.birlestir, renk: '#2d9d78', is: () => openDialog('merge-pdfs', { files: [], combineNew: true }) },
    { ad: 'k.tara', ikon: IKON.tara, renk: '#1473e6', is: () => openDialog('scan', {}) },
    { ad: 'k.karsilastir', ikon: IKON.karsilastir, renk: '#9256d9', is: () => openDialog('compare', {}) },
    { ad: 'k.araclar', ikon: IKON.araclar, renk: '#4b4b4b', is: () => openDialog(TA_PENCERE, {}) },
  ];

  const uygulamalar = [
    { ad: 'Folio', alt: 'k.folioAlt', renk: '#c8102e', harf: 'Fo', aktif: true },
    { ad: 'Retouch', alt: 'k.retouchAlt', renk: '#1473e6', harf: 'Rt' },
    { ad: 'Vertex', alt: 'k.vertexAlt', renk: '#e68619', harf: 'Vx' },
    { ad: 'Spread', alt: 'k.spreadAlt', renk: '#9256d9', harf: 'Sp' },
  ];

  const Kart = (p) => {
    const [resim] = createResource(() => p.f.path, onizlemeAl);
    const tur = dosyaTuru(p.f.path);
    return (
      <div class="stp-ks-dosya" onClick={() => sonuAc(p.f)} title={p.f.path}>
        <div class="stp-ks-onizleme" classList={{ yok: !resim() }}>
          <Show when={resim()} fallback={<Ikon d={tur === 'dwg' ? IKON.dwg : IKON.yeni} boyut={40} />}>
            <img src={resim()} alt="" />
          </Show>
        </div>
        <span class={`stp-ks-tur stp-ks-tur-${tur}`}>{tur.toUpperCase()}</span>
        <span class="stp-ks-dad">{p.f.name || p.f.path.split(/[\\/]/).pop()}</span>
        <span class="stp-ks-zaman">{goreliZaman(p.f.timestamp, Date.now(), st)} · {klasorAdi(p.f.path)}</span>
        <span class="stp-ks-eylem">
          <button classList={{ sabit: !!p.f.pinned }} title={st(p.f.pinned ? 'k.sabitKaldir' : 'k.sabitle')} onClick={(e) => sabitle(e, p.f)}><Ikon d={IKON.pin} boyut={13} /></button>
          <button title={st('k.listedenKaldir')} onClick={(e) => listedenKaldir(e, p.f)}>✕</button>
        </span>
      </div>
    );
  };

  return (
    <Show when={gorunur()}>
      <div class="stp-ks"
        onDragOver={(e) => { e.preventDefault(); setSurukleniyor(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setSurukleniyor(false); }}
        onDrop={() => setSurukleniyor(false)}>
        <aside class="stp-ks-yan">
          <div class="stp-ks-marka">
            <span class="stp-ks-logo"><span>Fo</span></span>
            <div><b>Stippla Folio</b><small>Stippla Studio</small></div>
          </div>
          <button class="stp-ks-birincil" onClick={yeni}>＋  {st('k.yeni')}</button>
          <button class="stp-ks-ikincil" onClick={ac}>📂  {st('k.ac')}…</button>
          <button class="stp-ks-ikincil" onClick={() => openDialog(GP_PENCERE, {})}>🖼  {st('k.gorsel')}</button>
          <nav>
            <button classList={{ secili: sekme() === 'ana' }} onClick={() => setSekme('ana')}>{st('k.ana')}</button>
            <button classList={{ secili: sekme() === 'son' }} onClick={() => setSekme('son')}>{st('k.son')}</button>
            <button onClick={() => openDialog(TA_PENCERE, {})}>{st('ta.baslik')}</button>
          </nav>
          <div class="stp-ks-aile">
            <small>STIPPLA STUDIO</small>
            <For each={uygulamalar}>
              {(u) => (
                <div class="stp-ks-uyg" classList={{ aktif: u.aktif }} title={st(u.alt)}>
                  <span class="stp-ks-logo kucuk"><span>{u.harf}</span></span>
                  <span>{u.ad}</span>
                  <Show when={!u.aktif}><em>{st('k.yakinda')}</em></Show>
                </div>
              )}
            </For>
          </div>
          <div class="stp-ks-alt">
            <button onClick={async () => (await import('../core/keybindings/app-shortcuts.js')).voerSneltoetsUit('app.preferences')}>⚙  {st('k.ayarlar')}</button>
            <button onClick={() => openDialog('about', {})}>ⓘ  {st('k.hakkinda')}</button>
            <button onClick={() => setGizli(true)}>⤫  {st('k.bosAlan')}</button>
            <span class="stp-ks-surum">{surum() ? `v${surum()}` : ''}</span>
          </div>
        </aside>

        <main class="stp-ks-ana">
          <Show when={sekme() === 'ana'}>
            <h1>{st('k.merhaba')}</h1>
            <p class="stp-ks-giris">{st('k.giris')}</p>
            <h2>{st('k.hizliBasla')}</h2>
            <div class="stp-ks-hizli">
              <For each={hizli}>
                {(h) => (
                  <button class="stp-ks-kart" classList={{ ana: !!h.ana }} onClick={h.is}>
                    <span class="stp-ks-kikon" style={{ background: h.renk }}><Ikon d={h.ikon} /></span>
                    <span>{st(h.ad)}</span>
                  </button>
                )}
              </For>
            </div>
          </Show>

          <div class="stp-ks-sonbaslik">
            <h2>{st('k.son')}</h2>
            <input type="search" placeholder={st('k.ara')} value={ara()} onInput={(e) => setAra(e.target.value)} />
          </div>
          <Show when={sonlar().length} fallback={<p class="stp-ks-bos">{st('k.sonYok')}</p>}>
            <Show when={sekme() === 'ana'} fallback={
              <For each={gruplar()}>
                {(g) => (
                  <>
                    <div class="stp-ks-grup">{st(g.baslik)}</div>
                    <div class="stp-ks-izgara"><For each={g.dosyalar}>{(f) => <Kart f={f} />}</For></div>
                  </>
                )}
              </For>
            }>
              <div class="stp-ks-izgara">
                <For each={gruplar().flatMap((g) => g.dosyalar).slice(0, 12)}>{(f) => <Kart f={f} />}</For>
              </div>
            </Show>
          </Show>
        </main>
        <Show when={surukleniyor()}>
          <div class="stp-ks-birakma">{st('k.birakBaslik')}</div>
        </Show>
      </div>
    </Show>
  );
}
