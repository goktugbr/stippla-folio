import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listeyiTemizle, tasi, VARSAYILAN, hizliAraclar, cubugaEkleCikar, cubuktaMi } from './hizli-cubuk.js';
import { ARACLAR } from './araclar.js';

test('varsayılan araçların hepsi tanımlı', () => {
  const adlar = new Set(ARACLAR.map((a) => a.ad));
  for (const ad of VARSAYILAN) assert.ok(adlar.has(ad), ad);
  assert.deepEqual(hizliAraclar(), VARSAYILAN);
});

test('listeyiTemizle bilinmeyenleri ve tekrarları atar', () => {
  assert.deepEqual(listeyiTemizle(['not', 'yok-boyle', 'not', 5, 'vurgula']), ['not', 'vurgula']);
  assert.equal(listeyiTemizle('bozuk'), null);
});

test('tasi sınırlarda değişmez', () => {
  assert.deepEqual(tasi(['a', 'b', 'c'], 'b', -1), ['b', 'a', 'c']);
  assert.deepEqual(tasi(['a', 'b', 'c'], 'c', 1), ['a', 'b', 'c']);
  assert.deepEqual(tasi(['a', 'b'], 'x', 1), ['a', 'b']);
});

test('ekle/çıkar', () => {
  assert.equal(cubuktaMi('sikistir'), false);
  cubugaEkleCikar('sikistir');
  assert.equal(cubuktaMi('sikistir'), true);
  cubugaEkleCikar('sikistir');
  assert.equal(cubuktaMi('sikistir'), false);
});
