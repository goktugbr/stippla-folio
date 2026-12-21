import test from 'node:test';
import assert from 'node:assert/strict';
import { exifYonu, sayfaYerlesimi, hedefPiksel, donmusBoyut, dogrudanGomulebilir, dogalSirala, gorselMi, KAGITLAR } from './gorsellerden-pdf-mantik.js';

function exifliJpeg(yon, kucukSonlu = true) {
  const tiff = kucukSonlu
    ? [0x49, 0x49, 0x2a, 0x00, 0x08, 0, 0, 0, 0x01, 0x00, 0x12, 0x01, 0x03, 0x00, 0x01, 0, 0, 0, yon, 0, 0, 0, 0, 0, 0, 0]
    : [0x4d, 0x4d, 0x00, 0x2a, 0, 0, 0, 0x08, 0x00, 0x01, 0x01, 0x12, 0x00, 0x03, 0, 0, 0, 1, 0, yon, 0, 0, 0, 0, 0, 0];
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const len = app1.length + 2;
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...app1, 0xff, 0xda, 0, 2]);
}

test('EXIF yonu iki bayt sirasinda da okunur', () => {
  assert.equal(exifYonu(exifliJpeg(6)), 6);
  assert.equal(exifYonu(exifliJpeg(3, false)), 3);
  assert.equal(exifYonu(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2])), 1);
  assert.equal(exifYonu(new Uint8Array([1, 2, 3])), 1);
});

test('A4 otomatik yon: yatay fotograf yatay sayfaya ortalanir', () => {
  const y = sayfaYerlesimi({ gen: 4000, yuk: 3000, kagit: 'A4', yon: 'otomatik', bosluk: 36 });
  assert.equal(y.sayfaGen, KAGITLAR.A4[1]);
  assert.equal(y.sayfaYuk, KAGITLAR.A4[0]);
  assert.ok(y.w <= y.sayfaGen - 72 + 1e-9 && y.h <= y.sayfaYuk - 72 + 1e-9);
  assert.ok(Math.abs(y.x * 2 + y.w - y.sayfaGen) < 1e-9);
  assert.ok(Math.abs(y.w / y.h - 4 / 3) < 1e-9);
});

test('dikey zorlanirsa yatay gorsel dikey sayfaya sigar', () => {
  const y = sayfaYerlesimi({ gen: 4000, yuk: 3000, kagit: 'A3', yon: 'dikey' });
  assert.deepEqual([y.sayfaGen, y.sayfaYuk], KAGITLAR.A3);
  assert.ok(Math.abs(y.w - KAGITLAR.A3[0]) < 1e-9);
});

test('gorsel boyutu: sayfa gorsel oraninda, uzun kenar A4 kadar', () => {
  const y = sayfaYerlesimi({ gen: 1000, yuk: 3000, kagit: 'gorsel' });
  assert.ok(Math.abs(y.sayfaYuk - KAGITLAR.A4[1]) < 1e-9);
  assert.ok(Math.abs(y.sayfaGen - KAGITLAR.A4[1] / 3) < 1e-9);
});

test('kalite kucultur ama buyutmez', () => {
  assert.deepEqual(hedefPiksel(4000, 3000, 'kucuk'), [1754, 1316]);
  assert.deepEqual(hedefPiksel(800, 600, 'kucuk'), [800, 600]);
  assert.deepEqual(hedefPiksel(9000, 6000, 'orijinal'), [9000, 6000]);
});

test('donme boyutlari degistirir', () => {
  assert.deepEqual(donmusBoyut(4, 3, 90), [3, 4]);
  assert.deepEqual(donmusBoyut(4, 3, 180), [4, 3]);
  assert.deepEqual(donmusBoyut(4, 3, -90), [3, 4]);
});

test('dogrudan gomme yalnizca duz JPEG/PNG ve orijinal kalitede', () => {
  const duz = exifliJpeg(1);
  assert.equal(dogrudanGomulebilir({ bytes: duz, kalite: 'orijinal', derece: 0 }), true);
  assert.equal(dogrudanGomulebilir({ bytes: exifliJpeg(6), kalite: 'orijinal', derece: 0 }), false);
  assert.equal(dogrudanGomulebilir({ bytes: duz, kalite: 'yuksek', derece: 0 }), false);
  assert.equal(dogrudanGomulebilir({ bytes: duz, kalite: 'orijinal', derece: 90 }), false);
});

test('dogal siralama ve uzanti kontrolu', () => {
  assert.deepEqual(dogalSirala([{ ad: 'f10.jpg' }, { ad: 'f2.jpg' }, { ad: 'F1.jpg' }]).map((x) => x.ad), ['F1.jpg', 'f2.jpg', 'f10.jpg']);
  assert.equal(gorselMi('IMG_001.HEIC'), true);
  assert.equal(gorselMi('plan.pdf'), false);
});
