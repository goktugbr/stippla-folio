import test from 'node:test';
import assert from 'node:assert/strict';
import { siganSayisi, gizlenecekler } from './baslik-tasma.js';

test('yalnız alana sığan araçlar sayılır', () => {
  assert.equal(siganSayisi([30, 60, 90], 90), 3);
  assert.equal(siganSayisi([30, 60, 90], 89), 2);
  assert.equal(siganSayisi([30, 60, 90], 10), 0);
  assert.equal(siganSayisi([], 100), 0);
});

test('sağdan gizlenir, ardında araç kalmayan ayraç da gizlenir', () => {
  const o = ['arac', 'arac', 'ayrac', 'arac', 'ayrac', 'arac'];
  assert.deepEqual(gizlenecekler(o, 4), [false, false, false, false, false, false]);
  assert.deepEqual(gizlenecekler(o, 3), [false, false, false, false, true, true]);
  assert.deepEqual(gizlenecekler(o, 2), [false, false, true, true, true, true]);
  assert.deepEqual(gizlenecekler(o, 0), [true, true, true, true, true, true]);
});
