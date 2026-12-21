// Upstream stil dosyalarını derleme sırasında Stippla'nın ortak kurallarına
// uydurur; dosyaların kendisi değişmez, birleştirmeler çakışmasız kalır.
//   - 11 pikselden küçük yazı yok
//   - tümü büyük harf başlık yok
//   - düz yüzey: iki renkli dikey degrade yerine tek renk
//   - sert kırmızı (#e81123) yerine ortak --stp-danger
// vite.config.js bunu uiScaleCss'ten önce çalıştırır.

const BUYUK_HARF_KALIR = /cad-input-code/; // kullanıcının yazdığı kod gerçekten büyük harf
const KIRMIZI = /#e81123\b/gi;

export function yaziBoyutu(deger) {
  return deger.replace(/^(\d*\.?\d+)px$/, (tum, n) => (Number(n) > 0 && Number(n) < 11 ? '11px' : tum));
}

/** `linear-gradient(to bottom, A 0%, B 100%)` -> A. İkon çizen degradeler (45deg vb.) kalır. */
export function duzYuzey(deger) {
  const m = deger.match(/^linear-gradient\((?:to bottom,\s*)?((?:var\([^()]*\)|#[0-9a-f]{3,8}))(?:\s+0%)?,\s*(?:var\([^()]*\)|#[0-9a-f]{3,8})(?:\s+100%)?\)$/i);
  if (!m) return deger;
  return m[1].startsWith('#') ? `var(--theme-surface, ${m[1]})` : m[1];
}

export function stipplaCss() {
  return {
    postcssPlugin: 'stippla-css-uyarla',
    Once(kok) {
      kok.walkDecls((d) => {
        // styles.css her şeyi @import eder: dosyaya kuralın kendi kaynağından bakılır.
        const dosya = d.source?.input?.file?.replaceAll('\\', '/') || '';
        if (!/\/open-pdf-studio\/styles\/[^/]+\.css$/.test(dosya)) return;
        const secici = d.parent?.selector || '';
        if (d.prop === 'font-size') d.value = yaziBoyutu(d.value);
        else if (d.prop === 'text-transform' && d.value === 'uppercase' && !BUYUK_HARF_KALIR.test(secici)) {
          d.parent.walkDecls('letter-spacing', (l) => { l.remove(); });
          d.value = 'none';
        } else if (d.prop === 'background') d.value = duzYuzey(d.value);
        if (KIRMIZI.test(d.value) && !d.value.includes('gradient') && !d.value.includes('var(')) {
          d.value = d.value.replace(KIRMIZI, 'var(--stp-danger, #e81123)');
        }
        KIRMIZI.lastIndex = 0;
      });
    },
  };
}
