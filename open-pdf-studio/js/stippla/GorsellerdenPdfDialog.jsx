// Stippla Folio: "Gorsellerden PDF olustur" penceresi.
// tek pencerede: gorselleri birak, sirala,
// dondur, sayfa boyutu ve kaliteyi sec, tek tikla PDF.
import { createSignal, For, Show, onMount, onCleanup } from 'solid-js';
import Dialog from '../solid/components/Dialog.jsx';
import { closeDialog, showMessage } from '../solid/stores/dialogStore.js';
import { st } from './metinler.js';
import { dogalSirala, gorselMi } from './gorsellerden-pdf-mantik.js';
import { OLAY, PENCERE } from './birakma.js';
import './stippla.css';

let sayac = 0;

const IK = {
  sol: 'M15 5l-7 7 7 7',
  sag: 'M9 5l7 7-7 7',
  dondur: 'M20 12a8 8 0 11-3-6.2 M20 4v5h-5',
  cop: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
};
const Cizgi = (p) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style={p.ters ? { transform: 'scaleX(-1)' } : undefined}><path d={p.d} /></svg>
);

export default function GorsellerdenPdfDialog(props) {
  const [ogeler, setOgeler] = createSignal([]);
  const [kagit, setKagit] = createSignal('A4');
  const [yon, setYon] = createSignal('otomatik');
  const [bosluk, setBosluk] = createSignal('dar');
  const [kalite, setKalite] = createSignal('yuksek');
  const [calisiyor, setCalisiyor] = createSignal('');
  const [suruklenen, setSuruklenen] = createSignal(-1);
  const [secili, setSecili] = createSignal(-1);
  const [hedef, setHedef] = createSignal(-1);
  const [birakiliyor, setBirakiliyor] = createSignal(false);

  // Siralama surukle-birak ile, ama HTML5 DnD yerine isaretci olaylariyla:
  // masaustu kabugu dosya birakmayi yakaladigi icin Windows'ta HTML5 DnD
  // pencere icinde calismaz.
  function surukleBasla(e, i) {
    if (e.button !== 0 || e.target.closest('button')) return;
    const x0 = e.clientX, y0 = e.clientY;
    let basladi = false;
    const hareket = (m) => {
      if (!basladi && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
      basladi = true;
      setSuruklenen(i);
      const kart = document.elementFromPoint(m.clientX, m.clientY)?.closest?.('.stp-gp-kart');
      setHedef(kart ? Number(kart.dataset.i) : -1);
    };
    const birak = () => {
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', birak);
      if (basladi && hedef() >= 0) tasi(i, hedef());
      setSuruklenen(-1);
      setHedef(-1);
    };
    window.addEventListener('pointermove', hareket);
    window.addEventListener('pointerup', birak);
  }

  const kapat = () => {
    for (const o of ogeler()) URL.revokeObjectURL(o.url);
    closeDialog(PENCERE);
  };

  async function oku(o) {
    if (typeof o === 'string') {
      const { readBinaryFile, isTauri } = await import('../core/platform.js');
      // Birakilan/secilen yolu once izin kapsamina al (upstream de boyle yapar).
      if (isTauri()) { try { await window.__TAURI__.core.invoke('allow_fs_scope', { path: o }); } catch { /* yok */ } }
      return { ad: o.split(/[\\/]/).pop(), bytes: new Uint8Array(await readBinaryFile(o)) };
    }
    return { ad: o.name, bytes: new Uint8Array(await o.arrayBuffer()) };
  }

  async function ekle(kaynaklar) {
    const yeni = [];
    for (const k of Array.from(kaynaklar || [])) {
      try {
        const { ad, bytes } = await oku(k);
        if (!gorselMi(ad)) continue;
        const url = URL.createObjectURL(new Blob([bytes]));
        yeni.push({ id: ++sayac, ad, bytes, url, derece: 0 });
      } catch (e) {
        console.warn('[stippla] gorsel okunamadi', k, e);
      }
    }
    if (yeni.length) setOgeler([...ogeler(), ...yeni]);
  }

  async function sec() {
    const { openFileDialog } = await import('../core/platform.js');
    const uzantilar = ['jpg', 'jpeg', 'jfif', 'png', 'gif', 'bmp', 'webp', 'avif', 'heic', 'heif', 'tif', 'tiff', 'svg'];
    try {
      const sonuc = await openFileDialog(uzantilar, { multiple: true });
      if (!sonuc) return;
      // Tarayicida File, masaustunde yol gelir.
      await ekle(Array.isArray(sonuc) ? sonuc : (sonuc instanceof FileList ? Array.from(sonuc) : [sonuc]));
    } catch (e) {
      console.error('[stippla] dosya secilemedi', e);
    }
  }

  const disaridanEkle = (e) => ekle(e.detail?.ogeler);
  // Masaustunde surukleme HTML olayi vermez; kabugun olayini dinle.
  let tauriBirak = null;
  onMount(async () => {
    try {
      const w = window.__TAURI__?.webviewWindow?.getCurrentWebviewWindow?.();
      const birak = await w?.onDragDropEvent((e) => setBirakiliyor(e.payload.type === 'enter' || e.payload.type === 'over'));
      if (kapandi) birak?.(); else tauriBirak = birak;
    } catch { /* tarayici */ }
  });
  let kapandi = false;
  onCleanup(() => { kapandi = true; tauriBirak?.(); });
  onMount(() => {
    window.addEventListener(OLAY, disaridanEkle);
    if (props?.data?.ogeler?.length) ekle(props.data.ogeler);
  });
  onCleanup(() => window.removeEventListener(OLAY, disaridanEkle));

  const guncelle = (i, degis) => setOgeler(ogeler().map((o, k) => (k === i ? { ...o, ...degis } : o)));
  const dondur = (i, d) => guncelle(i, { derece: (ogeler()[i].derece + d + 360) % 360 });
  const kaldir = (i) => {
    const l = [...ogeler()];
    const [c] = l.splice(i, 1);
    if (c) URL.revokeObjectURL(c.url);
    setOgeler(l);
  };
  const tasi = (from, to) => {
    if (from === to || from < 0 || to < 0) return;
    const l = [...ogeler()];
    const [o] = l.splice(from, 1);
    l.splice(Math.min(to, l.length), 0, o);
    setOgeler(l);
    setSecili(to);
  };

  function tusa(e) {
    const i = secili();
    if (i < 0 || i >= ogeler().length || e.target.closest('select,input')) return;
    if (e.key === 'Delete') { kaldir(i); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && e.ctrlKey) { tasi(i, i - 1); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && e.ctrlKey) { tasi(i, i + 1); e.preventDefault(); }
    else if (e.key.toLowerCase() === 'r') { dondur(i, e.shiftKey ? -90 : 90); e.preventDefault(); }
  }

  async function olustur() {
    const l = ogeler();
    if (!l.length) { showMessage(st('gp.enAzBir')); return; }
    try {
      const { gorsellerdenPdf } = await import('./gorsellerden-pdf.js');
      const ilkAd = l[0].ad.replace(/\.[^.]+$/, '');
      const bytes = await gorsellerdenPdf(
        l.map((o) => ({ ad: o.ad, bytes: o.bytes, derece: o.derece })),
        { kagit: kagit(), yon: yon(), bosluk: bosluk(), kalite: kalite(), baslik: ilkAd },
        (i, n) => setCalisiyor(st('gp.calisiyor', { i, n })),
      );
      const { createBlankPDF } = await import('../pdf/loader.js');
      kapat();
      await createBlankPDF(0, 0, 0, bytes, { fileName: `${ilkAd}.pdf` });
    } catch (e) {
      setCalisiyor('');
      console.error('[stippla] PDF olusturulamadi', e);
      showMessage(e?.ad ? st('gp.okunamadi', { ad: e.ad }) : String(e?.message || e));
    }
  }

  const footer = (
    <>
      <div class="stp-gp-durum">{calisiyor() || (ogeler().length ? st('gp.adet', { n: ogeler().length }) : '')}</div>
      <div class="stp-gp-dugmeler">
        <button class="pref-btn pref-btn-secondary" onClick={kapat}>{st('gp.iptal')}</button>
        <button class="pref-btn pref-btn-primary" disabled={!!calisiyor() || !ogeler().length} onClick={olustur}>{st('gp.olustur')}</button>
      </div>
    </>
  );

  const secim = (etiket, deger, setter, secenekler) => (
    <label class="stp-gp-ayar">
      <span>{etiket}</span>
      <select value={deger()} onChange={(e) => setter(e.target.value)}>
        <For each={secenekler}>{([v, m]) => <option value={v}>{m}</option>}</For>
      </select>
    </label>
  );

  return (
    <Dialog title={st('gp.baslik')} dialogClass="stp-gp-dialog" bodyClass="stp-gp-govde" footerClass="stp-gp-alt" onClose={kapat} footer={footer}>
      <div class="stp-gp-ust">
        <button class="pref-btn pref-btn-secondary" onClick={sec}>{st('gp.ekle')}</button>
        <button class="pref-btn pref-btn-secondary" disabled={ogeler().length < 2} onClick={() => setOgeler(dogalSirala(ogeler()))}>{st('gp.sirala')}</button>
        <span class="stp-gp-ipucu">{ogeler().length > 1 ? st('gp.surukleIpucu') : ''}</span>
      </div>
      <div
        class="stp-gp-izgara"
        classList={{ birakiliyor: birakiliyor(), bos: !ogeler().length }}
        tabIndex={0}
        onKeyDown={tusa}
        onDragOver={(e) => { e.preventDefault(); setBirakiliyor(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setBirakiliyor(false); }}
        onDrop={(e) => {
          // Yalnizca tarayici surumu: masaustunde dosya birakma birakma.js'ten gelir.
          e.preventDefault();
          e.stopPropagation();
          setBirakiliyor(false);
          if (e.dataTransfer?.files?.length) ekle(e.dataTransfer.files);
        }}
      >
        <Show when={ogeler().length} fallback={
          <button class="stp-gp-bos" onClick={sec}>
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v14H4z M8 10a1.5 1.5 0 100-.01 M20 15l-5-5-8 9" /></svg>
            <span>{st('gp.birak')}</span>
            <small>{st('gp.desteklenen')}</small>
          </button>
        }>
          <For each={ogeler()}>
            {(o, i) => (
              <div
                class="stp-gp-kart"
                data-i={i()}
                classList={{ secili: secili() === i(), suruklenen: suruklenen() === i(), hedef: hedef() === i() && suruklenen() !== i() }}
                onClick={() => setSecili(i())}
                onPointerDown={(e) => surukleBasla(e, i())}
              >
                <div class="stp-gp-resim">
                  <img src={o.url} alt="" style={{ transform: `rotate(${o.derece}deg)` }} draggable={false} />
                </div>
                <div class="stp-gp-no">{i() + 1}</div>
                <div class="stp-gp-ad" title={o.ad}>{o.ad}</div>
                <div class="stp-gp-arac">
                  <button title={st('gp.solaDondur')} onClick={(e) => { e.stopPropagation(); dondur(i(), -90); }}><Cizgi d={IK.dondur} ters /></button>
                  <button title={st('gp.sagaDondur')} onClick={(e) => { e.stopPropagation(); dondur(i(), 90); }}><Cizgi d={IK.dondur} /></button>
                  <button title={st('gp.sola')} disabled={i() === 0} onClick={(e) => { e.stopPropagation(); tasi(i(), i() - 1); }}><Cizgi d={IK.sol} /></button>
                  <button title={st('gp.saga')} disabled={i() === ogeler().length - 1} onClick={(e) => { e.stopPropagation(); tasi(i(), i() + 1); }}><Cizgi d={IK.sag} /></button>
                  <button title={st('gp.kaldir')} onClick={(e) => { e.stopPropagation(); kaldir(i()); }}><Cizgi d={IK.cop} /></button>
                </div>
              </div>
            )}
          </For>
        </Show>
      </div>
      <div class="stp-gp-ayarlar">
        {secim(st('gp.kagit'), kagit, setKagit, [['A4', 'A4'], ['A3', 'A3'], ['Letter', 'Letter'], ['gorsel', st('gp.kagitGorsel')]])}
        {secim(st('gp.yon'), yon, setYon, [['otomatik', st('gp.yonOtomatik')], ['dikey', st('gp.yonDikey')], ['yatay', st('gp.yonYatay')]])}
        {secim(st('gp.bosluk'), bosluk, setBosluk, [['yok', st('gp.boslukYok')], ['dar', st('gp.boslukDar')], ['normal', st('gp.boslukNormal')]])}
        {secim(st('gp.kalite'), kalite, setKalite, [['orijinal', st('gp.kaliteOrijinal')], ['yuksek', st('gp.kaliteYuksek')], ['kucuk', st('gp.kaliteKucuk')]])}
      </div>
    </Dialog>
  );
}
