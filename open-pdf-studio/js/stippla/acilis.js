// Açılışta boş pencere görünmesin (Rust tarafı: src-tauri/src/stippla_pencere.rs).
// Pencere önce görünmez (DWM "cloak") gösterilir; ilk kare boyanınca burası haber
// verir ve pencere tek seferde dolu olarak belirir. Haber gelmezse Rust kendisi açar.

/** Pencere zeminini temayla eşitler: açılışta ve yeniden boyutlandırırken beyaz parlama olmaz. */
export function pencereZemini(koyu, host = globalThis) {
  const cagir = host.__TAURI__?.core?.invoke;
  if (!cagir || host.__OPDS_HEADLESS__ === true) return;
  Promise.resolve(cagir('stippla_zemin', { koyu: !!koyu })).catch(() => {});
}

/** Karşılama ekranı ya da şerit yerleşti mi? */
const ANA_ICERIK = '.stp-ks-ana, .ribbon-content.active, .ribbon-content';
const LOGOLAR = '.app-icon, .stp-ks-logo';

async function icerikBekle(host, kare, suruyor) {
  const d = host.document;
  if (!d) return;
  while (suruyor() && !(d.querySelector(ANA_ICERIK)?.getBoundingClientRect().height > 0)) await kare();
  await d.fonts?.ready;
  await Promise.all([...d.querySelectorAll(LOGOLAR)].map((r) => r.decode?.().catch(() => {})));
  // Metin ya da görsel içeren ilk kare tarayıcıda gerçekten boyandı mı?
  // Boyanmadan pencere açılmaz; yalnız süre sınırı bunu keser.
  if (!host.performance?.getEntriesByName) return;
  while (suruyor() && !host.performance.getEntriesByName('first-contentful-paint').length) await kare();
}

/** İçerik, yazı tipi ve logo hazır olup iki kare geçince (en çok `sinirMs`) pencereyi görünür yapar. */
export async function ilkKareHazir({ host = globalThis, sinirMs = 4000 } = {}) {
  const cagir = host.__TAURI__?.core?.invoke;
  if (!cagir || host.__OPDS_HEADLESS__ === true) return;
  let suruyor = true;
  const isaretle = (ad) => host.performance?.mark?.(`stippla-${ad}`);
  const kare = () => new Promise((r) => host.requestAnimationFrame(() => r()));
  isaretle('bekle');
  await Promise.race([
    (async () => {
      await icerikBekle(host, kare, () => suruyor);
      isaretle('icerik');
      await kare(); await kare();
      // rAF boyamadan önce gelir; karenin ekrana verilmesi için kısa bir pay.
      await new Promise((r) => host.setTimeout(r, 80));
    })(),
    new Promise((r) => host.setTimeout(r, sinirMs)),
  ]);
  suruyor = false;
  isaretle('goster');
  try { await cagir('stippla_ilk_kare'); } catch { /* Rust'taki süre sınırı açar */ }
}
