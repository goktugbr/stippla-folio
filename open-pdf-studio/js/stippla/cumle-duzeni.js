// English UI strings in sentence case ("Zoom in", not "Zoom In"). Upstream's
// en JSON stays as it is: i18n/config.js passes the loaded bundle through here.
// Only labels in Title Case change; sentences, names and shortcuts stay.

/** Words that keep their capital: names, formats, keys. */
const ADLAR = new Set(`Stippla Folio Studio OpenAEC Foundation Windows Linux Explorer Finder Tesseract Tauri Microsoft Excel Word Dropbox Claude
 Helvetica Arial Git GitHub Java Mac Android English Dutch German Turkish American Traditional Navy Ember Autodesk Revit AutoCAD Acrobat Adobe
 Ctrl Shift Alt Esc Enter Escape Backspace Del Win Super Cmd Command Option Space PageUp PageDown PrtScn Flate Crypt
 Monday January February March April June July August September October November December Bézier Bezier Gaussian Unicode`.split(/\s+/).filter(Boolean));
/** Lower-case words inside a Title Case label. */
const KUCUK = new Set('a an and as at by default for from in into of off on onto or out over per the this to up via vs with'.split(' '));

const SOZCUK = /^([("'“‘[]*)([A-Za-z][A-Za-z'’]*(?:-[A-Za-z]+)*)(.*)$/;
const baslikli = (s) => /^[A-Z][a-z'’]+(-[A-Za-z][a-z]*)*$/.test(s) && !ADLAR.has(s);

/** The rest of a compound: "In/Out" -> "In/out", "Short-Long" -> "Short-long". */
const devam = (s) => s.replace(/([/-])([A-Z][a-z]+)/g, (t, ayrac, sozcuk) => (ADLAR.has(sozcuk) ? t : ayrac + sozcuk.toLowerCase()));

function etiket(metin) {
  let ilk = true; // the next word starts a label
  const cikti = [];
  for (const p of metin.split(' ')) {
    const m = p.match(SOZCUK);
    if (!m) {
      cikti.push(p);
      if (/^[A-Za-z{\d]/.test(p)) ilk = false; else if (/^[—–:|>→·•-]$/.test(p)) ilk = true;
      continue;
    }
    const [, once, s, sonra] = m;
    // A plain lower-case word means this is a sentence, not a Title Case label.
    if (!ilk && /^[a-z]/.test(s) && !KUCUK.has(s)) return metin;
    if (!baslikli(s)) cikti.push(p);
    else cikti.push(once + (ilk ? devam(s) : s.toLowerCase()) + devam(sonra));
    // A code in front ("NEN47-12 Wall") is not the first word of the label.
    ilk = /[.!?:]$/.test(sonra) || (ilk && /^[A-Z]+\d/.test(p));
  }
  return cikti.join(' ');
}

/** Button names quoted in a sentence: choose "Save to tool set". */
const alintilar = (metin) => metin.replace(/"([A-Z][^"]{2,40})"/g, (_, ad) => `"${etiket(ad)}"`);

/** One string. Parts around a dash and a note in brackets are labels of their own. */
export function cumleDuzeni(metin) {
  if (typeof metin !== 'string') return metin;
  if (metin.length > 80 || /[\n<]/.test(metin)) return alintilar(metin);
  return metin.split(/( [—–] | (?=\())/).map((p) => (/^ [—–]? ?$/.test(p) ? p : etiket(p))).map(alintilar).join('');
}

/** A whole namespace of the en bundle. */
export function cumleDuzeniAgaci(veri) {
  if (typeof veri === 'string') return cumleDuzeni(veri);
  if (!veri || typeof veri !== 'object' || Array.isArray(veri)) return veri;
  return Object.fromEntries(Object.entries(veri).map(([k, v]) => [k, cumleDuzeniAgaci(v)]));
}
