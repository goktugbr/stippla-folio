// Stippla Studio ortak temasını (stippla-brand/theme.md) Folio'ya uygular.
// Upstream styles/themes.css'teki "dark" ve "light" bloklarını okuyup renkleri
// ortak tokenlara (--stp-*, stippla-modern.css) eşler ve js/stippla/stippla-tema.css'i üretir.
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

// Asıl eşleme: tema değişkeni -> ortak token (stippla-modern.css'teki --stp-*).
// Burada adı geçmeyen değişkenler yukarıdaki renk tablosuyla eşlenir.
const TOKEN = {
  // Genel
  bg: 'surface', surface: 'bg', border: 'line', text: 'text', 'text-secondary': 'muted',
  accent: 'accent', 'accent-hover': 'accent-hover', hover: 'control', active: 'accent',
  // Başlık çubuğu
  'titlebar-bg-start': 'rail', 'titlebar-bg-end': 'rail', 'titlebar-border': 'line',
  'titlebar-text': 'text', 'titlebar-text-secondary': 'muted', 'titlebar-btn-color': 'text',
  'titlebar-btn-hover': 'control', 'titlebar-btn-active': 'control-hover',
  'window-btn-color': 'text', 'window-btn-hover': 'control',
  // Dosya sekmesi öbür sekmeler gibi
  'file-tab-bg': 'yok', 'file-tab-hover': 'control', 'file-tab-text': 'muted',
  // Şerit
  'ribbon-bg-start': 'bg', 'ribbon-bg-end': 'bg', 'ribbon-border': 'line',
  'ribbon-tabs-bg-start': 'rail', 'ribbon-tabs-bg-end': 'rail', 'ribbon-content-bg': 'bg',
  'ribbon-text': 'muted', 'ribbon-text-hover': 'text', 'ribbon-tab-hover': 'control',
  'ribbon-tab-active-bg': 'bg', 'ribbon-tab-active-border': 'yok',
  'ribbon-btn-hover': 'control', 'ribbon-btn-hover-border': 'yok',
  'ribbon-btn-active-bg': 'selected', 'ribbon-btn-active-border': 'yok', 'ribbon-btn-active-text': 'link',
  'ribbon-icon-stroke': 'muted', 'ribbon-group-label': 'muted', 'ribbon-group-border': 'line',
  'ribbon-input-bg': 'surface', 'ribbon-input-border': 'yok', 'ribbon-input-text': 'text',
  'ribbon-input-focus-border': 'link', 'ribbon-input-focus-bg': 'surface', 'ribbon-input-label': 'muted',
  'ribbon-dropdown-arrow': 'muted',
  'ctx-tab-border': 'yok', 'ctx-tab-text': 'link', 'ctx-tab-hover-bg': 'control', 'ctx-tab-active-text': 'text',
  // Dosya menüsü
  'app-menu-bg': 'bg', 'app-menu-sidebar': 'rail', 'app-menu-sidebar-border': 'yok', 'app-menu-text': 'text',
  'app-menu-item-hover': 'control', 'app-menu-item-hover-text': 'text', 'app-menu-icon': 'muted',
  'app-menu-shortcut': 'muted', 'app-menu-shortcut-hover': 'muted', 'app-menu-divider': 'line',
  // Belge sekmeleri
  'tab-bg': 'rail', 'tab-border': 'line', 'tab-hover': 'control', 'tab-active-bg': 'bg', 'tab-active-accent': 'link',
  'tab-text': 'muted', 'tab-active-text': 'text', 'tab-close-color': 'muted', 'tab-modified': 'link',
  'tab-empty-text': 'muted', 'tab-add-color': 'muted', 'tab-add-border': 'line', 'tab-add-hover': 'control',
  // Sayfanın çevresi
  'content-bg': 'canvas',
  // Paneller
  'panel-bg': 'bg', 'panel-border': 'line', 'panel-tab-bg': 'bg', 'panel-tab-text': 'muted',
  'panel-tab-hover': 'control', 'panel-tab-hover-text': 'text', 'panel-tab-active-bg': 'selected',
  'panel-tab-active-text': 'text', 'panel-accent': 'link', 'panel-header-text': 'text',
  'panel-toggle-bg': 'control', 'panel-toggle-hover': 'control-hover', 'panel-toggle-text': 'text',
  'panel-resize': 'line', 'panel-resize-hover': 'link',
  'thumbnail-bg': 'bg', 'thumbnail-hover': 'control', 'thumbnail-active-bg': 'selected',
  'thumbnail-active-border': 'link', 'thumbnail-selected-bg': 'selected', 'thumbnail-selected-border': 'yok',
  'thumbnail-selected-label': 'text', 'thumbnail-label': 'muted', 'thumbnail-active-label': 'text',
  '--bookmark-hover-bg': 'control', '--bookmark-selected-bg': 'selected', '--bookmark-selected-border': 'link',
  '--bookmark-current-bg': 'surface', 'bookmarks-empty': 'muted',
  // Durum çubuğu
  'status-bg': 'rail', 'status-border': 'line', 'status-text': 'muted', 'status-text-label': 'muted',
  'status-text-value': 'muted', 'status-hover': 'control', 'status-separator': 'line',
  'status-nav-text': 'muted', 'status-nav-hover': 'control',
  'placeholder-text': 'muted', 'placeholder-heading': 'text',
  // Bilgi şeritleri
  'notifbar-bg': 'surface', 'notifbar-border': 'line', 'notifbar-text': 'text', 'notifbar-icon': 'link',
  'notifbar-btn-bg': 'control', 'notifbar-btn-border': 'yok', 'notifbar-btn-text': 'text',
  'notifbar-btn-hover-bg': 'control-hover', 'notifbar-btn-hover-border': 'yok', 'notifbar-close': 'muted',
  'pdfabar-bg': 'surface', 'pdfabar-border': 'line', 'pdfabar-text': 'text', 'pdfabar-icon': 'bad',
  'pdfabar-btn-bg': 'control', 'pdfabar-btn-border': 'yok', 'pdfabar-btn-text': 'text',
  'pdfabar-btn-hover-bg': 'control-hover', 'pdfabar-btn-hover-border': 'yok', 'pdfabar-close': 'muted',
};
const deger = (t) => (t === 'yok' ? 'transparent' : `var(--stp-${t})`);
const kalan = new Set();

function esle(govde, tablo) {
  return govde.replace(/(--[\w-]+):\s*([^;]+);/g, (_, ad, eski) => {
    const t = TOKEN[ad] ?? TOKEN[ad.replace(/^--theme-/, '')];
    if (t) return `${ad}: ${deger(t)};`;
    kalan.add(ad);
    return `${ad}: ${eski.replace(/#[0-9a-fA-F]{3,6}\b|rgba\([^)]*\)/g, (r) => tablo[r.toLowerCase()] ?? tablo[r] ?? r)};`;
  });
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
console.log('js/stippla/stippla-tema.css yazıldı; renk tablosuyla eşlenen:', [...kalan].join(', ') || 'yok');
