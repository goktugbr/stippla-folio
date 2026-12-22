import assert from 'node:assert/strict';
import test from 'node:test';
import { cumleDuzeni, cumleDuzeniAgaci } from './cumle-duzeni.js';
import { stipplaCeviri } from './ceviri-ekleri.js';

const BEKLENEN = {
  'Zoom In': 'Zoom in', 'Fit Page (Ctrl+2)': 'Fit page (Ctrl+2)', "Don't Ask Again": "Don't ask again",
  'Header/Footer': 'Header/footer', 'Short-Long Dash': 'Short-long dash', 'Set as Default': 'Set as default',
  'Snap to Vertices (polyline nodes)': 'Snap to vertices (polyline nodes)', 'ISO A Series': 'ISO A series',
  'Export as Raster PDF': 'Export as raster PDF', 'NL NEN 1414 — Fire Protection': 'NL NEN 1414 — Fire protection',
};
test('başlık düzeni cümle düzenine döner', () => {
  for (const [giren, cikan] of Object.entries(BEKLENEN)) assert.equal(cumleDuzeni(giren), cikan);
});
test('cümle içinde tırnaklı düğme adı da düzelir', () => {
  assert.equal(cumleDuzeni('Right-click it and choose "Save to Tool Set".'), 'Right-click it and choose "Save to tool set".');
});
test('cümleler, adlar ve tuşlar değişmez', () => {
  for (const s of ['Open Studio, then wait for File Explorer.', 'Stippla Folio', 'Bold (Ctrl+B)', 'NEN47-12 Softwood', 'Click the Hand tool', '{{count}} of {{total}}', ''])
    assert.equal(cumleDuzeni(s), s);
});
test('yalnız İngilizce paket değişir, yer tutucular kalır', () => {
  const veri = { a: { b: 'Copy {{count}} Pages' }, c: 3 };
  assert.deepEqual(cumleDuzeniAgaci(veri), { a: { b: 'Copy {{count}} pages' }, c: 3 });
  assert.equal(stipplaCeviri('en', 'x', veri).a.b, 'Copy {{count}} pages');
  assert.equal(stipplaCeviri('de', 'x', veri), veri);
});
