import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = (yol) => readFileSync(new URL(yol, import.meta.url), 'utf8');

test('koyu temada sembol önizlemeleri çevrilir, güvenlik işaretleri kendi renginde kalır', () => {
  const css = oku('./stippla-modern.css');
  const cevir = css.indexOf('.stp-sembol-onizleme) > :is(svg, img) { filter: invert(1) hue-rotate(180deg); }');
  const renkli = css.indexOf('.stp-renkli > :is(svg, img) { filter: none;');
  assert.ok(cevir > 0 && renkli > cevir, 'renkli istisna genel kuraldan sonra gelmeli');
  const palet = oku('../solid/components/SymbolPalette.jsx');
  assert.match(palet, /startsWith\('nen1414-'\) \? ' stp-renkli'/);
  assert.equal(palet.match(/class=\{sinif\(\)\}/g).length, 2);
});
