import test from 'node:test';
import assert from 'node:assert/strict';
import { sonDosyalariGrupla, goreliZaman, klasorAdi, dosyaTuru } from './karsilama-mantik.js';

const st = (k, v = {}) => `${k}${v.n ?? ''}`;
const S = 1_800_000_000_000;

test('son dosyalar gruplanir ve aranir', () => {
  const d = [
    { path: 'C:\\a\\plan.pdf', name: 'plan.pdf', timestamp: S - 1000 },
    { path: 'C:\\a\\eski.pdf', name: 'eski.pdf', timestamp: S - 30 * 86400000 },
    { path: 'C:\\a\\hafta.dwg', name: 'hafta.dwg', timestamp: S - 3 * 86400000 },
    { path: 'C:\\a\\sabit.pdf', name: 'sabit.pdf', timestamp: S - 99 * 86400000, pinned: true },
  ];
  assert.deepEqual(sonDosyalariGrupla(d, '', S).map((g) => g.baslik), ['k.sabitlenen', 'k.bugun', 'k.buHafta', 'k.dahaEski']);
  assert.deepEqual(sonDosyalariGrupla(d, 'PLAN', S).map((g) => g.dosyalar[0].name), ['plan.pdf']);
});

test('goreli zaman', () => {
  assert.equal(goreliZaman(S - 10, S, st), 'k.azOnce');
  assert.equal(goreliZaman(S - 5 * 60000, S, st), 'k.dkOnce5');
  assert.equal(goreliZaman(S - 26 * 3600000, S, st), 'k.dun');
});

test('klasor ve tur', () => {
  assert.equal(klasorAdi('C:\\Users\\G\\Desktop\\12 SAMPLE ROAD\\plan.pdf'), 'Desktop\\12 SAMPLE ROAD');
  assert.equal(dosyaTuru('x.DXF'), 'dwg');
  assert.equal(dosyaTuru('x.pdf'), 'pdf');
});
