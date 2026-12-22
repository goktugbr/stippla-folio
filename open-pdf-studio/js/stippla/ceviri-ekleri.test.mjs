import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stipplaCeviri, ekMetinleriYukle } from './ceviri-ekleri.js';
import trEk from './ceviri-tr.js';
import deEk from './ceviri-de.js';
import { yaziBoyutu, duzYuzey } from '../../../stippla/css-uyarla.mjs';

const oku = (dil, ad) => JSON.parse(readFileSync(new URL(`../i18n/locales/${dil}/${ad}.json`, import.meta.url), 'utf8'));

test('eksik ve İngilizce kalan metinler tr ve de için tamamlanır', () => {
  for (const [dil, blok, olcek] of [['tr', 'Blok seçimi', 'Ölçek:'], ['de', 'Blockauswahl', 'Maßstab:']]) {
    const asil = oku(dil, 'ribbon');
    const r = stipplaCeviri(dil, 'ribbon', asil);
    assert.equal(r.home.blockSelect, blok);
    assert.equal(r.home.hand, asil.home.hand);
    assert.equal(stipplaCeviri(dil, 'statusbar', oku(dil, 'statusbar')).pageScale.label, olcek);
  }
  assert.equal(oku('tr', 'ribbon').home.blockSelect, undefined);
});

test('upstream çevirisi varsa o kalır; öbür diller değişmez', () => {
  assert.equal(stipplaCeviri('tr', 'ribbon', { home: { blockSelect: 'X' } }).home.blockSelect, 'X');
  const nl = { a: 1 };
  assert.equal(stipplaCeviri('nl', 'ribbon', nl), nl);
});

test('css uyarlaması: küçük yazı 11px, düz yüzey, ikon degradeleri kalır', () => {
  assert.equal(yaziBoyutu('9.5px'), '11px');
  assert.equal(yaziBoyutu('12px'), '12px');
  assert.equal(yaziBoyutu('0px'), '0px');
  assert.equal(duzYuzey('linear-gradient(to bottom, var(--a) 0%, var(--b) 100%)'), 'var(--a)');
  assert.equal(duzYuzey('linear-gradient(to bottom, var(--theme-surface, #ffffff) 0%, var(--theme-bg, #f5f5f5) 100%)'), 'var(--theme-surface, #ffffff)');
  assert.equal(duzYuzey('linear-gradient(#ffffff, #f5f5f5)'), 'var(--theme-surface, #ffffff)');
  const ikon = 'linear-gradient(45deg, transparent 50%, #333 50%)';
  assert.equal(duzYuzey(ikon), ikon);
});

test('ek metinler: anahtar ve yer tutucular İngilizceyle aynı, uygulanınca İngilizce kalmaz', async () => {
  await ekMetinleriYukle('tr');
  await ekMetinleriYukle('de');
  const bul = (v, yol) => yol.split('.').reduce((o, k) => o?.[k], v);
  const yer = (s) => (s.match(/\{\{\w+\}\}/g) || []).sort().join();
  for (const [dil, ekler] of [['tr', trEk], ['de', deEk]]) {
    for (const [ad, ek] of Object.entries(ekler)) {
      const en = oku('en', ad);
      stipplaCeviri('en', ad, en);
      const r = stipplaCeviri(dil, ad, oku(dil, ad));
      for (const [k, metin] of Object.entries(ek)) {
        assert.equal(typeof bul(en, k), 'string', `${dil}:${ad}:${k}`);
        assert.equal(yer(metin), yer(bul(en, k)), `${dil}:${ad}:${k}`);
        assert.notEqual(bul(r, k), bul(en, k), `${dil}:${ad}:${k}`);
      }
    }
  }
  // Upstream kendi çevirisini verirse o kalır.
  const u = stipplaCeviri('tr', 'dialogs', { link: { title: 'Upstream' } });
  assert.equal(u.link.title, 'Upstream');
  assert.equal(u.link.cancel, 'Vazgeç');
});
