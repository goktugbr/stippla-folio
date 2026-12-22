import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { NL_GRUPLARI, nlGruplariniKapat } from './sembol-gruplari.js';

test('NL grupları bir kez kapanır, sonra kullanıcının seçimi kalır', () => {
  const t = { disabledSymbolGroups: ['benim'] };
  assert.equal(nlGruplariniKapat(t), true);
  assert.deepEqual(t.disabledSymbolGroups, ['benim', ...NL_GRUPLARI]);
  t.disabledSymbolGroups = [];
  assert.equal(nlGruplariniKapat(t), false);
  assert.deepEqual(t.disabledSymbolGroups, []);
});
test('liste kaynaktaki bütün NL gruplarını kapsar', () => {
  const oku = (f) => readFileSync(new URL(`../solid/data/${f}`, import.meta.url), 'utf8');
  const nl = [...oku('nlSymbolLibrary.js').matchAll(/^    id: '(nl-[\w-]+)'/gm)].map((m) => m[1]);
  const nen = [...oku('nen1414-metadata.js').matchAll(/'(\w+)': \{ name: 'NL NEN/g)].map((m) => `nen1414-${m[1].toLowerCase()}`);
  assert.deepEqual([...nl, ...nen].sort(), [...NL_GRUPLARI].sort());
});
