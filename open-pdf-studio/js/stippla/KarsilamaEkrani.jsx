// Stippla Folio: Stippla Studio karsilama ekrani. Acik belge yokken tum calisma
// alaninin ustunde durur: hizli islemler, surukle-birak alani ve son dosyalar.
import { createSignal, createMemo, createResource, createEffect, on, For, Show, onMount, onCleanup } from 'solid-js';
import { state } from '../core/state.js';
import { openDialog } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { language } from '../i18n/useTranslation.js';
import { PENCERE as GP_PENCERE } from './birakma.js';
import { TA_PENCERE } from './TumAraclarDialog.jsx';
import { sonDosyalariGrupla, goreliZaman, klasorAdi, dosyaTuru } from './karsilama-mantik.js';
import { onizlemeAl } from './onizleme.js';
import './stippla.css';
import './stippla-tema.css';
import './stippla-modern.css';
import logo from './folio-logo.png?inline';
import { GORUNUMLER, gecerliGorunum, gorunumAyarla } from './gorunum.js';

const [gizli, setGizli] = createSignal(false);
/** Karsilama ekranini yeniden gosterir (Tum araclar > Ana sayfa). */
export function karsilamayiGoster() { setGizli(false); }
/** Karsilama ekranini kapatip bos calisma alanini gosterir (Tum araclar). */
export function bosAlanaGec() { setGizli(true); }

const IKON = {
  yeni: 'M6 3h8l4 4v14H6z M14 3v4h4 M12 11v6 M9 14h6',
  gorsel: 'M4 5h16v14H4z M8 10a1.5 1.5 0 100-.01 M20 15l-5-5-8 9',
  birlestir: 'M4 4h7v9H4z M13 11h7v9h-7z M11 8h4v3',
  tara: 'M3 14h18v5H3z M6 14V5h9l3 3v6',
  karsilastir: 'M3 4h8v16H3z M13 4h8v16h-8z M11 12h2',
  araclar: ['M4.5 3h4A1.5 1.5 0 0110 4.5v4A1.5 1.5 0 018.5 10h-4A1.5 1.5 0 013 8.5v-4A1.5 1.5 0 014.5 3z', 'M15.5 3h4A1.5 1.5 0 0121 4.5v4a1.5 1.5 0 01-1.5 1.5h-4A1.5 1.5 0 0114 8.5v-4A1.5 1.5 0 0115.5 3z', 'M4.5 14h4a1.5 1.5 0 011.5 1.5v4A1.5 1.5 0 018.5 21h-4A1.5 1.5 0 013 19.5v-4A1.5 1.5 0 014.5 14z', 'M15.5 14h4a1.5 1.5 0 011.5 1.5v4a1.5 1.5 0 01-1.5 1.5h-4a1.5 1.5 0 01-1.5-1.5v-4a1.5 1.5 0 011.5-1.5z'].join(' '),
  belge: 'M6 3h8l4 4v14H6z M14 3v4h4',
  pin: 'M9 3h6l-1 6 3 3H7l3-3z M12 12v9',
  ayar: 'M12 9a3 3 0 100 6 3 3 0 000-6z M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  bilgi: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 11v5 M12 7.5v.5',
  kapat: 'M6 6l12 12 M18 6L6 18',
  ev: 'M4 11l8-7 8 7 M6 9.5V20h12V9.5',
  saat: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l3 2',
  // Gorunum secici
  system: 'M5 4h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z M8 20h8 M12 16v4',
  light: 'M12 8a4 4 0 100 8 4 4 0 000-8z M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4',
  dark: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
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
    { ad: 'k.yeni', ikon: IKON.yeni, is: yeni },
    { ad: 'k.gorsel', ikon: IKON.gorsel, is: () => openDialog(GP_PENCERE, {}) },
    { ad: 'k.birlestir', ikon: IKON.birlestir, is: () => openDialog('merge-pdfs', { files: [], combineNew: true }) },
    { ad: 'k.tara', ikon: IKON.tara, is: () => openDialog('scan', {}) },
    { ad: 'k.karsilastir', ikon: IKON.karsilastir, is: () => openDialog('compare', {}) },
    { ad: 'k.araclar', ikon: IKON.araclar, is: () => openDialog(TA_PENCERE, {}) },
  ];

  const tamZaman = (ms) => (ms ? new Date(ms).toLocaleString(language()) : '');

  const Kart = (p) => {
    const [resim] = createResource(() => p.f.path, onizlemeAl);
    const tur = dosyaTuru(p.f.path);
    return (
      <div class="stp-ks-dosya" onClick={() => sonuAc(p.f)} title={[p.f.path, tamZaman(p.f.timestamp)].filter(Boolean).join('\n')}>
        <div class="stp-ks-onizleme" classList={{ yok: !resim() }}>
          <Show when={resim()} fallback={<Ikon d={IKON.belge} boyut={34} />}>
            <img src={resim()} alt="" />
          </Show>
        </div>
        <Show when={tur !== 'pdf'}><span class="stp-ks-tur">{p.f.path.split('.').pop().toUpperCase()}</span></Show>
        <span class="stp-ks-dad">{p.f.name || p.f.path.split(/[\\/]/).pop()}</span>
        <span class="stp-ks-zaman">{[goreliZaman(p.f.timestamp, Date.now(), st), klasorAdi(p.f.path)].filter(Boolean).join(' · ')}</span>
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
            <img class="stp-ks-logo" decoding="sync" src={logo} alt="" width="36" height="36" />
            <b>Stippla Folio</b>
          </div>
          <button class="stp-ks-birincil" onClick={ac}>{st('k.ac')}…</button>
          <nav>
            <button classList={{ secili: sekme() === 'ana' }} onClick={() => setSekme('ana')}><Ikon d={IKON.ev} boyut={18} />{st('k.ana')}</button>
            <button classList={{ secili: sekme() === 'son' }} onClick={() => setSekme('son')}><Ikon d={IKON.saat} boyut={18} />{st('k.son')}</button>
            <button onClick={() => openDialog(TA_PENCERE, {})}><Ikon d={IKON.araclar} boyut={18} />{st('k.araclar')}</button>
          </nav>
          <div class="stp-ks-alt">
            <div class="stp-ks-gorunum" role="radiogroup" aria-label={st('k.gorunum')}>
              <For each={GORUNUMLER}>
                {(m) => (
                  <button role="radio" aria-checked={gecerliGorunum() === m} classList={{ secili: gecerliGorunum() === m }} title={st(`k.gorunum.${m}`)} aria-label={st(`k.gorunum.${m}`)} onClick={() => gorunumAyarla(m)}><Ikon d={IKON[m]} boyut={16} /></button>
                )}
              </For>
            </div>
            <button onClick={async () => (await import('../core/keybindings/app-shortcuts.js')).voerSneltoetsUit('app.preferences')}><Ikon d={IKON.ayar} boyut={18} />{st('k.ayarlar')}</button>
            <button onClick={() => openDialog('about', {})}><Ikon d={IKON.bilgi} boyut={18} />{st('k.hakkinda')}</button>
            <span class="stp-ks-surum">{surum() ? st('k.surum', { s: surum() }) : ''}</span>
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
                  <button class="stp-ks-kart" onClick={h.is}>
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
