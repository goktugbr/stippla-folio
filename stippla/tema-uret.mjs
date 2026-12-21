// Stippla Studio ortak temasını (stippla-brand/theme.md) Folio'ya uygular.
// Upstream styles/themes.css'teki "dark" ve "light" bloklarını okuyup renkleri
// ortak tokenlara eşler ve js/stippla/stippla-tema.css'i üretir.
// Upstream birleştirmesinden sonra yeniden çalıştırın: node stippla/tema-uret.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..', 'open-pdf-studio');
const kaynak = readFileSync(join(kok, 'styles/themes.css'), 'utf8');

function blok(ad) {
  const bas = kaynak.indexOf(`[data-theme="${ad}"] {`);
  if (bas < 0) throw new Error(`tema bulunamadı: ${ad}`);
  const son = kaynak.indexOf('\n}', bas);
  return kaynak.slice(kaynak.indexOf('{', bas) + 1, son);
}

// Renkler: stippla-brand/theme.md (nötr griler, Apple uygulamaları gibi sade).
const KOYU = {
  '#1a1a2e': '#1C1C1E', '#16213e': '#161618', '#0f3460': '#3A3A3E',
  '#1e293b': '#1C1C1E', '#172033': '#1C1C1E', '#1a2436': '#1C1C1E',
  '#0f172a': '#2A2A2D', '#334155': '#3A3A3E', '#475569': '#48484D',
  '#2a2a4a': '#242426', '#eaeaea': '#F5F5F7', '#8b8b8b': '#A1A1A8',
  '#64748b': '#7C7C82', '#a82d6e': '#2F78EA', '#922560': '#4688F0',
  '#c94d8a': '#6FB1FF', '#1e3a5f': '#22385A', '#60a5fa': '#6FB1FF',
  '#93c5fd': '#9CC8FF', '#2c5282': '#2F5F9E', '#22304a': '#2A2A2D',
  '#31315c': '#22385A', '#f0a6dc': '#6FB1FF', '#0e1730': '#161618',
  '#2a2a4e': '#22385A', '#6b3a7d': '#2F78EA', '#e06060': '#FF8F86',
  '#3b82f6': '#2F78EA',
  'rgba(168, 45, 110, 0.15)': 'rgba(47, 120, 234, 0.18)',
};
const ACIK = {
  '#a82d6e': '#1F6FE5', '#922560': '#1A60C9', '#8a2258': '#1A60C9',
  '#f5f5f5': '#F5F5F7', '#fafafa': '#F5F5F7', '#eeeeee': '#EDEDF0',
  '#eeeff2': '#EDEDF0', '#e0e0e0': '#E1E1E6', '#d1d5db': '#E1E1E6',
  '#e5e7eb': '#E6E6EB', '#1f2937': '#1D1D1F', '#6b7280': '#66666B',
  '#9ca3af': '#8E8E93', '#4b5563': '#48484D', '#efe6f5': '#E8F1FD',
  '#e8e0f0': '#E8F1FD', '#ddd3ec': '#D6E6FC', '#b07cc8': '#1F6FE5',
  '#4a3560': '#1D1D1F', '#b02a37': '#C0362C', '#3b82f6': '#1F6FE5',
  '#2563eb': '#1A60C9', '#1d4ed8': '#1A60C9',
  'rgba(168, 45, 110, 0.1)': 'rgba(31, 111, 229, 0.12)',
};

function esle(govde, tablo) {
  return govde.replace(/#[0-9a-fA-F]{3,6}\b|rgba\([^)]*\)/g, (r) => tablo[r.toLowerCase()] ?? tablo[r] ?? r);
}

const cikti = `/* OTOMATİK ÜRETİLDİ: node stippla/tema-uret.mjs — elle düzenlemeyin.
   Stippla Studio ortak renkleri (stippla-brand/theme.md), upstream dark/light temaları üzerine. */
html[data-theme="dark"] {${esle(blok('dark'), KOYU)}
  color-scheme: dark;
}

html[data-theme="light"] {${esle(blok('light'), ACIK)}
  color-scheme: light;
}
`;
writeFileSync(join(kok, 'js/stippla/stippla-tema.css'), cikti);
console.log('js/stippla/stippla-tema.css yazıldı');
