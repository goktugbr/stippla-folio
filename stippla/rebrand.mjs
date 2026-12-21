// Stippla Folio marka uygulamasi.
// Upstream (Open PDF Studio) adini ve baglantilarini brand.json'daki degerlerle degistirir.
// Idempotent: ikinci calistirmada 0 dosya degismeli.
// Kullanim (repo kokunden): node stippla/rebrand.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, 'open-pdf-studio');
const brand = JSON.parse(readFileSync(path.join(ROOT, 'stippla', 'brand.json'), 'utf8'));

const UP = brand.upstream.name;
const NAME = brand.name;
const suite = brand.suite;
const org = brand.upstream.org;
const license = brand.upstream.license;
const repoUrl = `https://github.com/${brand.repo}`;

const about = {
  en: {
    tagline: `Part of ${suite}. Free and open source, no paywall.`,
    companyName: suite,
    companyDescription: `Based on ${UP} by the ${org}, used and changed under the ${license} licence.`,
    copyright: `© 2026 Stippla · © 2026 ${org}`,
    license: `Licensed under ${license}. Free for personal and commercial use.`,
  },
  tr: {
    tagline: `${suite} ailesinin bir parçası. Ücretsiz ve açık kaynak, ödeme duvarı yok.`,
    companyName: suite,
    companyDescription: `${org} tarafından geliştirilen ${UP} tabanlıdır; ${license} lisansıyla kullanılmış ve değiştirilmiştir.`,
    copyright: `© 2026 Stippla · © 2026 ${org}`,
    license: `${license} lisansı altındadır. Kişisel ve ticari kullanım için ücretsizdir.`,
  },
};

let changed = 0;

// Dosyayi oku, fonksiyonla donustur, fark varsa yaz
function edit(file, fn) {
  if (!existsSync(file)) {
    console.warn(`Uyari: bulunamadi: ${path.relative(ROOT, file)}`);
    return;
  }
  const before = readFileSync(file, 'utf8');
  const after = fn(before);
  if (after !== before) {
    writeFileSync(file, after, 'utf8');
    changed++;
    console.log(`  guncellendi: ${path.relative(ROOT, file)}`);
  }
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 1. Dil dosyalari
const LOCALES = path.join(APP, 'js', 'i18n', 'locales');
for (const lang of readdirSync(LOCALES)) {
  const dir = path.join(LOCALES, lang);
  let files;
  try { files = readdirSync(dir).filter((f) => f.endsWith('.json')); } catch { continue; }
  for (const f of files) {
    edit(path.join(dir, f), (text) => {
      let t = text;
      if (lang === 'tr') {
        // Turkce ekler: sadece arkasindan kucuk Turkce harf gelmiyorsa
        for (const [from, to] of Object.entries(brand.trSuffixes)) {
          const re = new RegExp(escapeRe(UP + from) + '(?![a-zçğıöşü])', 'g');
          t = t.replace(re, NAME + to);
        }
      }
      t = t.replaceAll(UP, NAME);
      if (f === 'appMenu.json' && about[lang]) {
        const d = JSON.parse(t);
        Object.assign(d.aboutPanel, about[lang], { appName: NAME });
        t = JSON.stringify(d, null, 2) + '\n';
      }
      return t;
    });
  }
}

// 2. Hakkinda penceresi
edit(path.join(APP, 'js', 'solid', 'components', 'dialogs', 'AboutDialog.jsx'), (t) => t
  .replace(/(<img src=\{appIcoon\} alt=)"[^"]*"/, `$1"${NAME}"`)
  .replace("openExtern('https://open-aec.com/')", `openExtern('${brand.website}')`)
  .replace("openExtern('https://github.com/OpenAEC-Foundation/open-pdf-studio')", `openExtern('${repoUrl}')`)
  .replace(/openExtern\('mailto:[^']*'\)/, `openExtern('${repoUrl}/issues')`));

// 3. Pencere basliklari
edit(path.join(APP, 'index.html'), (t) => t.replace(/<title>[^<]*<\/title>/, `<title>${NAME}</title>`));
edit(path.join(APP, 'js', 'ui', 'chrome', 'tabs.js'), (t) =>
  t.replace(/const baseTitle = `[^`]*`;/, 'const baseTitle = `' + NAME + ' v${appVersion()}`;'));
edit(path.join(APP, 'js', 'ui', 'chrome', 'updater.js'), (t) => t.replaceAll(UP, NAME));

// 4. Tauri ayarlari
edit(path.join(APP, 'src-tauri', 'tauri.conf.json'), (t) => {
  const c = JSON.parse(t);
  c.productName = NAME;
  c.identifier = brand.identifier;
  for (const w of c.app?.windows ?? []) w.title = NAME;
  c.plugins ??= {};
  c.plugins.updater ??= {};
  c.plugins.updater.endpoints = [`${repoUrl}/releases/latest/download/latest.json`];
  const nsis = c.bundle?.windows?.nsis;
  if (nsis) {
    nsis.languages ??= [];
    if (!nsis.languages.includes('Turkish')) nsis.languages.push('Turkish');
  }
  return JSON.stringify(c, null, 2) + '\n';
});

console.log(`${NAME}: ${changed} dosya guncellendi.`);
