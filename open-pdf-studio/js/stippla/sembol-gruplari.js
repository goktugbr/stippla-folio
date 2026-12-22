// Araç paletinde Hollanda'ya özgü sembol grupları (NL …, NEN 1414) başta kapalı
// gelir; palet ayarlarından açılabilir. Tek seferlik: kullanıcının açtığı grup açık kalır.
// Kimlikler sabit yazılı, çünkü NEN 1414 grupları açılıştan sonra yüklenir.
export const NL_GRUPLARI = [
  'nl-ifc-bouw', 'nl-elektra', 'nl-bouwplaats', 'nl-sanitair', 'nl-keuken',
  ...['tb', 'tbk', 'td', 'tn', 'tr', 'tv', 'tw'].map((k) => `nen1414-${k}`),
];

/** Tercihlere bir kez uygular; değiştirdiyse true döner. */
export function nlGruplariniKapat(tercihler) {
  if (tercihler.stpNlGruplariKapali) return false;
  tercihler.stpNlGruplariKapali = true;
  tercihler.disabledSymbolGroups = [...new Set([...(tercihler.disabledSymbolGroups || []), ...NL_GRUPLARI])];
  return true;
}
