// Stippla Folio: karsilama ekraninin saf yardimcilari (node --test ile denenir).

export function dosyaTuru(yol) {
  const u = String(yol || '').toLowerCase().split('.').pop();
  if (u === 'pdf') return 'pdf';
  if (u === 'dwg' || u === 'dxf') return 'dwg';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'heic'].includes(u)) return 'img';
  return 'pdf';
}

export function klasorAdi(yol) {
  const p = String(yol || '').split(/[\\/]/);
  p.pop();
  return p.length ? p.slice(-2).join('\\') : '';
}

/** "az once", "5 dk once", "dun", "3 gun once", ya da tarih. */
export function goreliZaman(ms, simdi, st) {
  if (!ms) return '';
  const fark = Math.max(0, simdi - ms);
  const dk = Math.floor(fark / 60000);
  if (dk < 1) return st('k.azOnce');
  if (dk < 60) return st('k.dkOnce', { n: dk });
  const sa = Math.floor(dk / 60);
  if (sa < 24) return st('k.saOnce', { n: sa });
  const gun = Math.floor(sa / 24);
  if (gun === 1) return st('k.dun');
  if (gun < 7) return st('k.gunOnce', { n: gun });
  return new Date(ms).toLocaleDateString();
}

/** Sabitlenenler, bugun, bu hafta, daha eski. Bos gruplar cikarilir. */
export function sonDosyalariGrupla(dosyalar, sorgu, simdi) {
  const q = String(sorgu || '').toLocaleLowerCase('tr').trim();
  const uyan = (dosyalar || []).filter((f) => !q || String(f.name || f.path).toLocaleLowerCase('tr').includes(q) || String(f.path).toLocaleLowerCase('tr').includes(q));
  const gun = 86400000;
  const gruplar = [
    { baslik: 'k.sabitlenen', dosyalar: uyan.filter((f) => f.pinned) },
    { baslik: 'k.bugun', dosyalar: uyan.filter((f) => !f.pinned && simdi - (f.timestamp || 0) < gun) },
    { baslik: 'k.buHafta', dosyalar: uyan.filter((f) => !f.pinned && simdi - (f.timestamp || 0) >= gun && simdi - (f.timestamp || 0) < 7 * gun) },
    { baslik: 'k.dahaEski', dosyalar: uyan.filter((f) => !f.pinned && simdi - (f.timestamp || 0) >= 7 * gun) },
  ];
  for (const g of gruplar) g.dosyalar.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  return gruplar.filter((g) => g.dosyalar.length);
}
