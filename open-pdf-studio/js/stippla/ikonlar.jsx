// Stippla çizgi ikonları: 24'lük ızgara, 1.7 kalem, yuvarlak uç. Başlık çubuğu,
// karşılama ekranı ve panel başlıkları aynı çizimleri kullanır.
export const CIZIM = {
  ac: 'M3 7h6l2 2h10v10H3z',
  kaydet: 'M5 3h11l5 5v11a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M8 3v5h7V3 M7 21v-7h10v7',
  yazdir: 'M7 9V4h10v5 M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2 M7 14h10v6H7z',
  ayar: 'M12 9a3 3 0 100 6 3 3 0 000-6z M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
  geriAl: 'M9 14L4 9l5-5 M4 9h10.5a5.5 5.5 0 010 11H8',
  yinele: 'M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 000 11H16',
  onceki: 'M15 5l-7 7 7 7',
  sonraki: 'M9 5l7 7-7 7',
  asagi: 'M6 9l6 6 6-6',
  // Panel daralt/genişlet: dört kenar
  panelSolKapat: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M9 3v18 M16.5 15l-3-3 3-3',
  panelSolAc: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M9 3v18 M13.5 9l3 3-3 3',
  panelSagKapat: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M15 3v18 M7.5 9l3 3-3 3',
  panelSagAc: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M15 3v18 M10.5 15l-3-3 3-3',
  panelUstKapat: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M3 9h18 M9 16.5l3-3 3 3',
  panelUstAc: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M3 9h18 M9 13.5l3 3 3-3',
  panelAltKapat: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M3 15h18 M9 7.5l3 3 3-3',
  panelAltAc: 'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z M3 15h18 M9 10.5l3-3 3 3',
  goruntuleyici: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
};

export function Cizgi(p) {
  return (
    <svg viewBox="0 0 24 24" width={p.boyut || 16} height={p.boyut || 16} fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={p.d} /></svg>
  );
}

/** Aç/kapa oku: açıkken aşağı, kapalıyken sağa bakar. */
export function AcKapaOk(p) {
  return <span class="collapse-arrow stp-ok"><Cizgi d={p.kapali ? CIZIM.sonraki : CIZIM.asagi} boyut={14} /></span>;
}
