import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ISSUES_URL, RELEASES_PAGE, yeniKonu } from './baglantilar.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const oku = (...p) => fs.readFileSync(path.join(kok, ...p), 'utf8');

test('the pages are those of Stippla Folio', () => {
  assert.equal(ISSUES_URL, 'https://github.com/goktugbr/stippla-folio/issues');
  assert.equal(RELEASES_PAGE, 'https://github.com/goktugbr/stippla-folio/releases');
});

test('a new issue holds category, message, version and system', () => {
  const k = yeniKonu({ category: 'bug', message: '  Çizim & ölçü #1?\nİkinci satır ', version: '2026.51.7', os: 'Windows 11 x86_64' });
  const u = new URL(k.url);
  assert.equal(u.origin + u.pathname, `${ISSUES_URL}/new`);
  assert.equal(u.searchParams.get('title'), '[Bug] Çizim & ölçü #1?');
  assert.equal(u.searchParams.get('body'),
    'Çizim & ölçü #1?\nİkinci satır\n\n---\nCategory: Bug\nStippla Folio: 2026.51.7\nOS: Windows 11 x86_64');
  assert.equal(k.shortened, false);
});

test('a long message is cut in the address only, never through a character', () => {
  for (const harf of ['a', 'ş', '😀', '\n']) {
    const message = `x${harf.repeat(4998 / harf.length)}y`;
    const k = yeniKonu({ category: 'general', message, version: '1', os: 'W' });
    assert.ok(k.url.length <= 2000 && k.url.length > 1900, `${JSON.stringify(harf)} ${k.url.length}`);
    assert.equal(k.shortened, true);
    assert.ok(k.body.startsWith(message));
    const govde = new URL(k.url).searchParams.get('body');
    assert.ok(!govde.includes('\uFFFD'));
    assert.match(govde, /OS: W$/);
  }
  assert.doesNotThrow(() => yeniKonu({ category: 'bug', message: 'half \ud83d emoji', version: '1', os: 'W' }));
});

test('the feedback window sends nothing and asks no name or address', () => {
  const kaynak = oku('js', 'solid', 'components', 'dialogs', 'FeedbackDialog.jsx');
  assert.doesNotMatch(kaynak, /fetch\(|FormData|type="email"|type="file"|fullName/);
  assert.match(kaynak, /openExtern\(konu\.url\)/);
});

test('nothing asks GitHub for releases or updates by itself', () => {
  assert.doesNotMatch(oku('js', 'main.js'), /whats-new-trigger/);
  assert.doesNotMatch(oku('js', 'help', 'whats-new-trigger.js'), /fetchReleasePage\(1\)/);
  assert.doesNotMatch(oku('js', 'help', 'previous-version.js'), /fetch\(|api\.github\.com/);
  assert.deepEqual(JSON.parse(oku('src-tauri', 'tauri.conf.json')).plugins.updater.endpoints, []);
});

test('the note is there in three languages and names GitHub', () => {
  const m = oku('js', 'stippla', 'metinler.js');
  assert.equal([...m.matchAll(/'gb\.not': .*GitHub/g)].length, 3);
});
