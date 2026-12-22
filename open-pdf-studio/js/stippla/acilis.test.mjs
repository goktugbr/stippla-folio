import assert from 'node:assert/strict';
import test from 'node:test';
import { ilkKareHazir, pencereZemini } from './acilis.js';

const sahne = (raf) => {
  const olay = [];
  return { olay, host: {
    __TAURI__: { core: { invoke: async (k, a) => { olay.push(a ? `${k}:${a.koyu}` : k); } } },
    requestAnimationFrame: (f) => { olay.push('kare'); if (raf) queueMicrotask(f); },
    setTimeout,
  } };
};

test('iki kare sonra pencere görünür olur', async () => {
  const s = sahne(true);
  await ilkKareHazir(s);
  assert.deepEqual(s.olay, ['kare', 'kare', 'stippla_ilk_kare']);
});
test('kare gelmezse süre sınırı açar', async () => {
  const s = sahne(false);
  await ilkKareHazir({ ...s, sinirMs: 5 });
  assert.equal(s.olay.at(-1), 'stippla_ilk_kare');
});
test('tarayıcıda ve headless testte hiçbir şey çağrılmaz', async () => {
  await ilkKareHazir({ host: {} });
  const s = sahne(true); s.host.__OPDS_HEADLESS__ = true;
  await ilkKareHazir(s); pencereZemini(true, s.host);
  assert.deepEqual(s.olay, []);
});
test('zemin temaya göre gönderilir', () => {
  const s = sahne(true);
  pencereZemini(true, s.host); pencereZemini(false, s.host);
  assert.deepEqual(s.olay, ['stippla_zemin:true', 'stippla_zemin:false']);
});
test('içerik, yazı tipi ve logo hazır olmadan pencere açılmaz', async () => {
  const s = sahne(true);
  let yukseklik = 0; let kare = 0;
  s.host.requestAnimationFrame = (f) => { if (++kare === 3) yukseklik = 600; queueMicrotask(f); };
  s.host.document = {
    fonts: { get ready() { s.olay.push('yazi'); return Promise.resolve(); } },
    querySelector: () => ({ getBoundingClientRect: () => ({ height: yukseklik }) }),
    querySelectorAll: () => [{ decode: async () => { s.olay.push('logo'); } }],
  };
  s.host.performance = { mark() {}, getEntriesByName: () => (kare > 5 ? [{}] : []) };
  await ilkKareHazir(s);
  assert.deepEqual(s.olay, ['yazi', 'logo', 'stippla_ilk_kare']);
  assert.ok(kare >= 8);
});
