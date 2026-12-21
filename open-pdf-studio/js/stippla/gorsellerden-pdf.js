// Stippla Folio: gorsellerden PDF olusturma (tarayici/WebView tarafi).
import { sayfaYerlesimi, donmusBoyut, hedefPiksel, dogrudanGomulebilir, jpegMi, pngMi, KALITELER, BOSLUKLAR } from './gorsellerden-pdf-mantik.js';

/** EXIF yonu uygulanmis bir ImageBitmap. */
export async function gorselCoz(bytes) {
  return createImageBitmap(new Blob([bytes]), { imageOrientation: 'from-image' });
}

async function tuvaldenBytes(bmp, derece, [hg, hy], png, jpegKalite) {
  const [gg, gy] = donmusBoyut(hg, hy, derece);
  const tuval = document.createElement('canvas');
  tuval.width = gg;
  tuval.height = gy;
  const c = tuval.getContext('2d');
  if (!png) { c.fillStyle = '#fff'; c.fillRect(0, 0, gg, gy); }
  c.imageSmoothingQuality = 'high';
  c.translate(gg / 2, gy / 2);
  c.rotate((derece * Math.PI) / 180);
  c.drawImage(bmp, -hg / 2, -hy / 2, hg, hy);
  const blob = await new Promise((ok, red) => tuval.toBlob(
    (b) => (b ? ok(b) : red(new Error('toBlob basarisiz'))),
    png ? 'image/png' : 'image/jpeg', png ? undefined : jpegKalite));
  tuval.width = tuval.height = 0;
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * @param {Array<{ad:string, bytes:Uint8Array, derece:number}>} ogeler sirasiyla sayfalar
 * @param {{kagit:string, yon:string, bosluk:string, kalite:string, baslik?:string}} ayar
 * @param {(i:number, n:number) => void} [ilerleme]
 * @returns {Promise<Uint8Array>}
 */
export async function gorsellerdenPdf(ogeler, ayar, ilerleme = () => {}) {
  const { PDFDocument } = await import('pdf-lib');
  const { embedPngSnel } = await import('../pdf/embed-png-rust.js');
  const pdf = await PDFDocument.create();
  const kalite = KALITELER[ayar.kalite] ? ayar.kalite : 'orijinal';
  const bosluk = BOSLUKLAR[ayar.bosluk] ?? 0;
  for (let i = 0; i < ogeler.length; i++) {
    ilerleme(i + 1, ogeler.length);
    const { ad, bytes, derece = 0 } = ogeler[i];
    let gomulu = null;
    if (dogrudanGomulebilir({ bytes, kalite, derece })) {
      try {
        gomulu = jpegMi(bytes) ? await pdf.embedJpg(bytes) : await embedPngSnel(pdf, bytes);
      } catch { gomulu = null; }
    }
    if (!gomulu) {
      let bmp;
      try { bmp = await gorselCoz(bytes); } catch (e) {
        const hata = new Error(`okunamadi:${ad}`);
        hata.ad = ad;
        throw hata;
      }
      const hedef = hedefPiksel(bmp.width, bmp.height, kalite);
      // Cizim/ekran goruntusu (PNG) PNG kalir, keskin kalsin; fotograflar JPEG.
      const png = pngMi(bytes) && kalite === 'orijinal';
      const jq = KALITELER[kalite].jpeg ?? 0.95;
      const cikti = await tuvaldenBytes(bmp, derece, hedef, png, jq);
      bmp.close?.();
      gomulu = png ? await embedPngSnel(pdf, cikti) : await pdf.embedJpg(cikti);
    }
    const y = sayfaYerlesimi({ gen: gomulu.width, yuk: gomulu.height, kagit: ayar.kagit, yon: ayar.yon, bosluk });
    const sayfa = pdf.addPage([y.sayfaGen, y.sayfaYuk]);
    sayfa.drawImage(gomulu, { x: y.x, y: y.y, width: y.w, height: y.h });
    // UI'nin donmemesi icin her sayfadan sonra nefes al.
    await new Promise((r) => setTimeout(r, 0));
  }
  if (ayar.baslik) pdf.setTitle(ayar.baslik);
  pdf.setCreator('Stippla Folio');
  pdf.setProducer('Stippla Folio');
  return pdf.save();
}
