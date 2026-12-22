// Dar pencerede hangi yan panelin daralacağı (yalnız hesap; ölçüm dar-pencere.js'de).

/** Belge alanı bunun altına inince panel daralır (px). */
export const EN_AZ = 400;
/** Panel ancak belgeye bu kadar fazlası da kalacaksa geri açılır: titreme olmaz. */
export const PAY = 40;
/** Daralma sırası: araç paleti, özellikler, çizim araçları, sol panel. */
export const SIRA = ['palet', 'ozellik', 'cizim', 'sol'];

/**
 * Hangi paneller daralmalı?
 * alan: panellerle belgenin paylaştığı genişlik. paneller: { ad: { genis, dar } }.
 * onceki: şu an kendiliğinden dar olanlar. istenen: kullanıcının dar pencerede
 * açtıkları (eskiden yeniye); en sona kalırlar, sonuncusu hiç daralmaz.
 */
export function daralacaklar({ alan, paneller, onceki = [], istenen = [] }) {
  const olan = SIRA.filter((ad) => paneller[ad]);
  const acilan = istenen.filter((ad) => paneller[ad]);
  const sira = [...olan.filter((ad) => !acilan.includes(ad)), ...acilan];
  const enCok = sira.length - (acilan.length ? 1 : 0);
  const gereken = (sinir) => {
    let belge = alan - sira.reduce((t, ad) => t + paneller[ad].genis, 0);
    let n = 0;
    while (belge < sinir && n < enCok) { const p = paneller[sira[n++]]; belge += p.genis - p.dar; }
    return n;
  };
  const once = sira.filter((ad) => onceki.includes(ad)).length;
  // En az `gereken(EN_AZ)`, en çok `gereken(EN_AZ + PAY)`; arada kalan durum korunur.
  const adet = Math.max(gereken(EN_AZ), Math.min(once, gereken(EN_AZ + PAY)));
  return { dar: sira.slice(0, adet), rahat: gereken(EN_AZ + PAY) === 0 };
}
