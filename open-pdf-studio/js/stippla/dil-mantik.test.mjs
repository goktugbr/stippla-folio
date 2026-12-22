import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DILLER, studioDili, kullaniciSecti, secimDefteri } from './dil-mantik.js';

test('language.json: yalnızca en, tr, de; gerisi null', () => {
  for (const d of ['en', 'tr', 'de']) assert.equal(studioDili(`{ "language": "${d}" }`), d);
  assert.equal(studioDili('\uFEFF{"language":"de"}'), 'de');
  for (const m of ['{"language":"fr"}', '{"language":"auto"}', '{}', 'null', 'bozuk', '']) assert.equal(studioDili(m), null);
});

const secti = (kayitli, bayrak, uygulanan) =>
  kullaniciSecti({ kayitli, bayrak, uygulanan, secilmemis: (d) => !DILLER.includes(d) });

test('hiç seçilmemiş ya da listede olmayan dil Studio ayarını izler', () => {
  assert.equal(secti('auto', false, null), false);
  assert.equal(secti(undefined, false, null), false);
  assert.equal(secti('fr', false, null), false);
  assert.equal(secti('de', false, 'de'), false);
});

test('Folio içinde seçilen dil korunur', () => {
  assert.equal(secti('en', false, 'de'), true);
  assert.equal(secti('de', true, 'de'), true);
  assert.equal(secti('tr', false, null), true);
});

test('en, tr ve de metinleri aynı anahtarlara ve yer tutuculara sahip', async () => {
  const kaynak = await readFile(new URL('./metinler.js', import.meta.url), 'utf8');
  const nesne = kaynak.slice(kaynak.indexOf('const METINLER = ') + 17, kaynak.indexOf('\n};') + 2);
  const M = new Function(`return ${nesne}`)();
  const yer = (s) => (s.match(/\{\{\w+\}\}/g) || []).sort().join();
  assert.deepEqual(Object.keys(M).sort(), [...DILLER].sort());
  for (const d of DILLER) {
    assert.deepEqual(Object.keys(M[d]).sort(), Object.keys(M.en).sort(), d);
    for (const k of Object.keys(M.en)) assert.equal(yer(M[d][k]), yer(M.en[k]), `${d}:${k}`);
  }
});

const defter = (tercih = {}, depo = {}) => {
  const d = { tercih, depo, kayit: 0 };
  d.k = secimDefteri('x', { tercihler: () => d.tercih, kaydet: () => { d.kayit++; },
    oku: (k) => d.depo[k] ?? null, yaz: (k, v) => { if (v === null) delete d.depo[k]; else d.depo[k] = v; } });
  return d;
};

test('seçim kaydı preferences.json ile yaşar: depo silinince uygulanan değer seçim sayılmaz', () => {
  const d = defter({ theme: 'dark' });
  d.k.isaretle(false); d.k.uygulandi('dark');
  d.depo = {};
  assert.equal(d.k.secildi(), false);
  assert.equal(d.k.uygulanan(), 'dark');
  d.k.isaretle(true); d.depo = {};
  assert.equal(d.k.secildi(), true);
});

test('eski sürümün deposu okunur, ilk yazmada tercihlere geçer; aynı değer yeniden kaydedilmez', () => {
  const d = defter({}, { xSecildi: '1', xUygulanan: 'dark' });
  assert.equal(d.k.secildi(), true);
  assert.equal(d.k.uygulanan(), 'dark');
  d.k.isaretle(true); d.k.isaretle(true);
  assert.equal(d.tercih.xSecildi, true);
  assert.equal(d.kayit, 1);
});
