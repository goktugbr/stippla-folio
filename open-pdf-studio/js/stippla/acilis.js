// Açılışta boş pencere görünmesin (Rust tarafı: src-tauri/src/stippla_pencere.rs).
// Pencere önce görünmez (DWM "cloak") gösterilir; ilk kare boyanınca burası haber
// verir ve pencere tek seferde dolu olarak belirir. Haber gelmezse Rust kendisi açar.

/** Pencere zeminini temayla eşitler: açılışta ve yeniden boyutlandırırken beyaz parlama olmaz. */
export function pencereZemini(koyu, host = globalThis) {
  const cagir = host.__TAURI__?.core?.invoke;
  if (!cagir || host.__OPDS_HEADLESS__ === true) return;
  Promise.resolve(cagir('stippla_zemin', { koyu: !!koyu })).catch(() => {});
}

/** İki kare bekler (en çok `sinirMs`), sonra pencereyi görünür yapar. */
export async function ilkKareHazir({ host = globalThis, sinirMs = 1400 } = {}) {
  const cagir = host.__TAURI__?.core?.invoke;
  if (!cagir || host.__OPDS_HEADLESS__ === true) return;
  const kare = () => new Promise((r) => host.requestAnimationFrame(() => r()));
  await Promise.race([
    (async () => {
      await kare(); await kare();
      // rAF boyamadan önce gelir; karenin ekrana verilmesi için kısa bir pay.
      await new Promise((r) => host.setTimeout(r, 80));
    })(),
    new Promise((r) => host.setTimeout(r, sinirMs)),
  ]);
  try { await cagir('stippla_ilk_kare'); } catch { /* Rust'taki süre sınırı açar */ }
}
