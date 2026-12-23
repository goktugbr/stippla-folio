import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fontkit from '@pdf-lib/fontkit';
import { pdfjsAssets } from '../../scripts/pdfjs-assets.mjs';

const kok = fileURLToPath(new URL('../../', import.meta.url));
const TURLER = ['Regular', 'Bold', 'Italic', 'BoldItalic'];

test('derleme çıktısında Liberation 2.1.5 (OFL) bulunur, pdfjs-dist içindeki 1.07 değil', () => {
  const gecici = mkdtempSync(join(tmpdir(), 'stippla-liberation-'));
  try {
    for (const klasor of ['cmaps', 'standard_fonts', 'wasm']) {
      const hedef = join(gecici, 'node_modules/pdfjs-dist', klasor);
      mkdirSync(hedef, { recursive: true });
      if (klasor === 'standard_fonts') cpSync(join(kok, 'node_modules/pdfjs-dist', klasor), hedef, { recursive: true });
    }
    cpSync(join(kok, 'public/pdfjs/web/standard_fonts'), join(gecici, 'public/pdfjs/web/standard_fonts'), { recursive: true });
    const eklenti = pdfjsAssets();
    eklenti.configResolved({ root: gecici, build: { outDir: 'dist' }, base: '/', mode: 'production' });
    eklenti.writeBundle();
    const cikti = join(gecici, 'dist/pdfjs/web/standard_fonts');
    for (const tur of TURLER) {
      const font = fontkit.create(readFileSync(join(cikti, `LiberationSans-${tur}.ttf`)));
      assert.match(font.version, /2\.1\.5/, tur);
    }
    assert.match(readFileSync(join(cikti, 'LICENSE_LIBERATION'), 'utf8'), /SIL OPEN FONT LICENSE Version 1\.1/);
    assert.ok(readFileSync(join(cikti, 'FoxitSymbol.pfb')).length > 0);
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
});

test('kurulumun licenses klasöründe Liberation lisansı vardır', () => {
  const ayar = JSON.parse(readFileSync(join(kok, 'src-tauri/tauri.conf.json'), 'utf8'));
  assert.equal(ayar.bundle.resources['../public/pdfjs/web/standard_fonts/LICENSE_LIBERATION'], 'licenses/OFL-1.1-Liberation.txt');
});
