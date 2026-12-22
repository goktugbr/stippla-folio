import test from 'node:test';
import assert from 'node:assert/strict';
import { dosyaylaMi, enCok } from './dosyayla-acilis.js';

test('dosya listesi boşsa ya da okunamazsa normal açılış', async () => {
  assert.equal(await dosyaylaMi(async () => ['a.pdf']), true);
  assert.equal(await dosyaylaMi(async () => []), false);
  assert.equal(await dosyaylaMi(async () => null), false);
  assert.equal(await dosyaylaMi(async () => { throw new Error('x'); }), false);
});

test('enCok: biten işi hemen, bitmeyeni süre dolunca bırakır, hatayı yutar', async () => {
  const t = Date.now();
  await enCok(Promise.resolve(), 2000);
  await enCok(Promise.reject(new Error('x')), 2000);
  assert.ok(Date.now() - t < 1000);
  await enCok(new Promise(() => {}), 30);
});
