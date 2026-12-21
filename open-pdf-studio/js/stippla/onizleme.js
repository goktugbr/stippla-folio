// Stippla Folio: son dosyalar icin kucuk onizleme (ilk sayfa).
// Bellekte onbellekte tutulur; okunamayan dosya sessizce simgeyle kalir.
const onbellek = new Map();
let sira = Promise.resolve();

export function onizlemeAl(yol) {
  if (onbellek.has(yol)) return onbellek.get(yol);
  // Ag suruculerini bogmamak icin onizlemeler tek tek uretilir.
  const is = (sira = sira.then(() => uret(yol)).catch((e) => { console.warn('[stippla] onizleme uretilemedi', yol, e); return null; }));
  onbellek.set(yol, is);
  return is;
}

async function uret(yol) {
  const { isTauri, readBinaryFile } = await import('../core/platform.js');
  if (!/\.pdf$/i.test(yol)) return null;
  if (isTauri()) {
    try { await window.__TAURI__.core.invoke('allow_fs_scope', { path: yol }); } catch { /* yok */ }
  }
  const bytes = new Uint8Array(await readBinaryFile(yol));
  await import('../pdf/loader.js'); // pdf.js isci ayarlari burada yapilir
  const pdfjs = await import('pdfjs-dist');
  const gorev = pdfjs.getDocument({ data: bytes });
  try {
    const belge = await gorev.promise;
    const sayfa = await belge.getPage(1);
    const v1 = sayfa.getViewport({ scale: 1 });
    const olcek = Math.min(352 / v1.width, 248 / v1.height);
    const v = sayfa.getViewport({ scale: olcek });
    const tuval = document.createElement('canvas');
    tuval.width = Math.ceil(v.width);
    tuval.height = Math.ceil(v.height);
    await sayfa.render({ canvasContext: tuval.getContext('2d'), viewport: v }).promise;
    return tuval.toDataURL('image/jpeg', 0.8);
  } finally {
    // pdf.js 6: destroy() belgede degil, yukleme gorevinde.
    await gorev.destroy().catch(() => {});
  }
}
