// Stippla Folio: Stippla Studio karsilama ekrani (Photoshop / AutoCAD baslangic
// sayfasi gibi). Acik belge yokken tum calisma alaninin ustunde durur:
// hizli islemler, surukle-birak alani ve son dosyalar.
import { createSignal, createMemo, createResource, createEffect, on, For, Show, onMount, onCleanup } from 'solid-js';
import { state } from '../core/state.js';
import { openDialog } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { PENCERE as GP_PENCERE } from './birakma.js';
import { TA_PENCERE } from './TumAraclarDialog.jsx';
import { sonDosyalariGrupla, goreliZaman, klasorAdi, dosyaTuru } from './karsilama-mantik.js';
import { onizlemeAl } from './onizleme.js';
import './stippla.css';
import './stippla-tema.css';
import './stippla-modern.css';
import logo from './folio-logo.png';
import { GORUNUMLER, gecerliGorunum, gorunumAyarla } from './gorunum.js';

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
  ayar: 'M12 9a3 3 0 100 6 3 3 0 000-6z M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  bilgi: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 11v5 M12 7.5v.5',
  kapat: 'M6 6l12 12 M18 6L6 18',
  bos: 'M4 4h16v16H4z M4 9h16',
  ev: 'M4 11l8-7 8 7 M6 9.5V20h12V9.5',
  saat: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l3 2',
};

function Ikon(p) {
  return (
    <svg viewBox="0 0 24 24" width={p.boyut || 22} height={p.boyut || 22} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d={p.d} /></svg>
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
  // Son belge kapaninca listeyi hemen yenile.
  createEffect(on(() => state.documents?.length || 0, (n) => { if (n === 0) yenile(); }, { defer: true }));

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
    { ad: 'k.ac', ikon: IKON.ac, is: ac, ana: true },
    { ad: 'k.yeni', ikon: IKON.yeni, is: yeni },
    { ad: 'k.gorsel', ikon: IKON.gorsel, is: () => openDialog(GP_PENCERE, {}) },
    { ad: 'k.birlestir', ikon: IKON.birlestir, is: () => openDialog('merge-pdfs', { files: [], combineNew: true }) },
    { ad: 'k.tara', ikon: IKON.tara, is: () => openDialog('scan', {}) },
    { ad: 'k.karsilastir', ikon: IKON.karsilastir, is: () => openDialog('compare', {}) },
    { ad: 'k.araclar', ikon: IKON.araclar, is: () => openDialog(TA_PENCERE, {}) },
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
          <button title={st('k.listedenKaldir')} onClick={(e) => listedenKaldir(e, p.f)}><Ikon d={IKON.kapat} boyut={13} /></button>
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
            <img class="stp-ks-logo" src={logo} alt="" width="40" height="40" />
            <div><b>Stippla Folio</b></div>
          </div>
          <button class="stp-ks-birincil" onClick={ac}>{st('k.ac')}…</button>
          <nav>
            <button classList={{ secili: sekme() === 'ana' }} onClick={() => setSekme('ana')}><Ikon d={IKON.ev} boyut={17} />{st('k.ana')}</button>
            <button classList={{ secili: sekme() === 'son' }} onClick={() => setSekme('son')}><Ikon d={IKON.saat} boyut={17} />{st('k.son')}</button>
            <button onClick={() => openDialog(TA_PENCERE, {})}><Ikon d={IKON.araclar} boyut={17} />{st('ta.baslik')}</button>
          </nav>
          <div class="stp-ks-alt" style={{ "margin-top": "auto" }}>
            <div class="stp-ks-gorunum" role="radiogroup" aria-label={st('k.gorunum')}>
              <For each={GORUNUMLER}>
                {(m) => (
                  <button role="radio" aria-checked={gecerliGorunum() === m} classList={{ secili: gecerliGorunum() === m }} onClick={() => gorunumAyarla(m)}>{st(`k.gorunum.${m}`)}</button>
                )}
              </For>
            </div>
            <button onClick={async () => (await import('../core/keybindings/app-shortcuts.js')).voerSneltoetsUit('app.preferences')}><Ikon d={IKON.ayar} boyut={16} />{st('k.ayarlar')}</button>
            <button onClick={() => openDialog('about', {})}><Ikon d={IKON.bilgi} boyut={16} />{st('k.hakkinda')}</button>
            <button onClick={() => setGizli(true)}><Ikon d={IKON.bos} boyut={16} />{st('k.bosAlan')}</button>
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
                    <span class="stp-ks-kikon"><Ikon d={h.ikon} /></span>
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
