import test from 'node:test';
import assert from 'node:assert/strict';
import { daralacaklar, EN_AZ, PAY } from './dar-pencere-mantik.js';

const P = { palet: { genis: 220, dar: 32 }, ozellik: { genis: 300, dar: 32 }, cizim: { genis: 84, dar: 32 }, sol: { genis: 204, dar: 32 } };
const TOPLAM = 808;
const dene = (alan, o = {}) => daralacaklar({ alan, paneller: P, ...o }).dar;

test('yer azaldıkça sırayla daralır: palet, özellikler, çizim araçları, sol', () => {
  assert.deepEqual(dene(1300), []);
  assert.deepEqual(dene(1080), ['palet']);
  assert.deepEqual(dene(900), ['palet', 'ozellik']);
  assert.deepEqual(dene(740), ['palet', 'ozellik', 'cizim']);
  assert.deepEqual(dene(595), ['palet', 'ozellik', 'cizim', 'sol']);
});

test('pay: sınırda gidip gelince durum değişmez, sonuç kararlıdır', () => {
  const sinir = TOPLAM + EN_AZ;
  assert.deepEqual(dene(sinir), []);
  assert.deepEqual(dene(sinir - 1), ['palet']);
  assert.deepEqual(dene(sinir + PAY - 1, { onceki: ['palet'] }), ['palet']);
  assert.deepEqual(dene(sinir + PAY, { onceki: ['palet'] }), []);
  for (let dar = [], w = 1400; w > 300; w -= 7) {
    dar = dene(w, { onceki: dar });
    assert.deepEqual(dene(w, { onceki: dar }), dar);
  }
});

test('kullanıcının açtığı panel açık kalır, sıradaki daralır', () => {
  assert.deepEqual(dene(900, { onceki: ['ozellik'], istenen: ['palet'] }), ['ozellik', 'cizim']);
  assert.ok(!dene(595, { istenen: ['palet'] }).includes('palet'));
  // İki panel açıldıysa eskisi yer verir, sonuncu kalır.
  assert.deepEqual(dene(595, { istenen: ['palet', 'ozellik'] }), ['cizim', 'sol', 'palet']);
});

test('olmayan ya da kullanıcının daralttığı panel sayılmaz; yer varsa istek unutulur', () => {
  const { palet, ...kalan } = P;
  assert.deepEqual(daralacaklar({ alan: 900, paneller: kalan, onceki: ['palet'] }).dar, ['ozellik']);
  assert.equal(daralacaklar({ alan: 1400, paneller: P, istenen: ['palet'] }).rahat, true);
  assert.equal(daralacaklar({ alan: 1000, paneller: P, istenen: ['palet'] }).rahat, false);
  assert.deepEqual(daralacaklar({ alan: 300, paneller: {} }).dar, []);
});
