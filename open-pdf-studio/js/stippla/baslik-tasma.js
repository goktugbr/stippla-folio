// Başlık çubuğunda sığmayan araçları bulur; bunlar "..." menüsüne geçer.
// Dosya adı araçların altında kalmaz: ad için yer ayrılır, araçlar ona göre azalır.

/** Dosya adına ayrılan en büyük genişlik ve sürüklemek için kalan boşluk (px, %100 arayüz). */
export const AD_PAYI = 180;
export const BOSLUK = 24;

/** `sonlar`: araçların bitiş konumları (soldan sağa). Kaç tanesi `alan`a sığıyor? */
export function siganSayisi(sonlar, alan) {
  let n = 0;
  while (n < sonlar.length && sonlar[n] <= alan) n++;
  return n;
}

/** Ardından görünen araç kalmayan ayraçlar gizlenir. Çıktı: her öğe için gizli mi? */
export function gizlenecekler(ogeler, sigan) {
  let arac = 0;
  const gizli = ogeler.map((o) => (o === 'arac' ? arac++ >= sigan : false));
  let gorunenVar = false;
  for (let i = ogeler.length - 1; i >= 0; i--) {
    if (ogeler[i] === 'ayrac') { gizli[i] = !gorunenVar; gorunenVar = false; }
    else if (!gizli[i]) gorunenVar = true;
  }
  return gizli;
}

/** Çubuğu ölçer, sığmayanları işaretler (`data-tasti`) ve gizlenen düğmeleri döndürür. */
export function cubuguYerlestir(cubuk, tum) {
  const baslik = cubuk.closest('.title-bar');
  if (!baslik) return [];
  const ogeler = [...cubuk.children].filter((e) => e !== tum && e.matches('.quick-access-btn, .quick-access-separator'));
  for (const e of ogeler) e.removeAttribute('data-tasti');
  const sol = baslik.getBoundingClientRect().left;
  const olcek = Number.parseFloat(getComputedStyle(baslik).getPropertyValue('--ui-scale')) || 1;
  const ad = baslik.querySelector('.file-name');
  const adPayi = ad?.textContent ? Math.min(ad.scrollWidth, AD_PAYI * olcek) : 0;
  const pencere = baslik.querySelector('.window-controls')?.offsetWidth || 0;
  const alan = baslik.clientWidth - pencere - adPayi - 2 * BOSLUK;
  if (cubuk.getBoundingClientRect().right - sol <= alan) return [];
  const araclar = ogeler.filter((e) => e.matches('.quick-access-btn'));
  const sonlar = araclar.map((e) => e.getBoundingClientRect().right - sol);
  const gizli = gizlenecekler(ogeler.map((e) => (e.matches('.quick-access-btn') ? 'arac' : 'ayrac')),
    siganSayisi(sonlar, alan - tum.offsetWidth - 4));
  ogeler.forEach((e, i) => { if (gizli[i]) e.setAttribute('data-tasti', ''); });
  return ogeler.filter((e, i) => gizli[i] && e.matches('.quick-access-btn'));
}
