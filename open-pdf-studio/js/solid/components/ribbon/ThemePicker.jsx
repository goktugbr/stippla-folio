import { createSignal, onMount, onCleanup, For } from 'solid-js';
import { gorunumAyarla } from '../../../stippla/gorunum.js';
import { currentTheme } from '../../stores/ribbonStore.js';
import { useTranslation } from '../../../i18n/useTranslation.js';
import { volgPopup } from './ribbon-popup.js';

const THEME_OPTIONS = [
  { value: 'system', labelKey: 'theme.system', swatches: ['#f5f5f5', '#ffffff', '#1a1a2e', '#16213e'] },
  { value: 'default', labelKey: 'theme.default', swatches: ['#36363E', '#44444C', '#D97706', '#FAFAF9'] },
  { value: 'light', labelKey: 'theme.light', swatches: ['#f5f5f5', '#ffffff', '#a82d6e', '#1f2937'] },
  { value: 'dark', labelKey: 'theme.dark', swatches: ['#1a1a2e', '#16213e', '#a82d6e', '#eaeaea'] },
  { value: 'blue', labelKey: 'theme.blue', swatches: ['#0d1b2a', '#1b263b', '#00b4d8', '#e0e1dd'] },
  { value: 'amber-navy', labelKey: 'theme.amberNavy', swatches: ['#1a1a2e', '#242445', '#D97706', '#C4B199'] },
  { value: 'warm-ember', labelKey: 'theme.warmEmber', swatches: ['#3E3636', '#4a4242', '#D97706', '#F5F0EB'] },
  { value: 'highContrast', labelKey: 'theme.highContrast', swatches: ['#000000', '#0a0a0a', '#ffff00', '#ffffff'] },
];
// Stippla: only these are offered; the others stay for a theme saved earlier.
const DARK = THEME_OPTIONS.find(o => o.value === 'dark');
const CHOICES = THEME_OPTIONS.filter(o => ['system', 'light', 'dark'].includes(o.value));

export default function ThemePicker() {
  const { t } = useTranslation('ribbon');
  const [open, setOpen] = createSignal(false);
  let pickerRef;
  // De lijst staat met position: fixed buiten de klip van de ribbon (#617).
  let toggleRef;
  let dropdownRef;
  volgPopup(() => dropdownRef, () => toggleRef, open);

  onMount(() => {
    const handler = (e) => {
      if (pickerRef && !pickerRef.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('click', handler);
    onCleanup(() => document.removeEventListener('click', handler));
  });

  const getLabel = () => {
    const theme = currentTheme();
    const option = THEME_OPTIONS.find(t => t.value === theme);
    return option ? t(option.labelKey) : t('theme.dark');
  };

  const getSwatches = () => {
    const theme = currentTheme();
    return THEME_OPTIONS.find(t => t.value === theme)?.swatches || DARK.swatches;
  };

  function selectTheme(option) {
    gorunumAyarla(option.value);
    setOpen(false);
  }

  return (
    <div class="ribbon-input-group" style={{ 'justify-content': 'center' }}>
      <label class="ribbon-input-label">{t('theme.label')}</label>
      <div class="theme-picker" id="theme-picker" ref={pickerRef}>
        <button
          class="theme-picker-toggle"
          id="theme-picker-toggle"
          ref={toggleRef}
          type="button"
          onClick={(e) => { e.stopPropagation(); setOpen(!open()); }}
        >
          <span class="theme-picker-swatches">
            <For each={getSwatches()}>
              {(color) => <span class="theme-swatch" style={{ background: color }}></span>}
            </For>
          </span>
          <span class="theme-picker-label">{getLabel()}</span>
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="10" height="10">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 9l6 6 6-6"/>
          </svg>
        </button>
        <div class={`theme-picker-dropdown${open() ? ' open' : ''}`} id="theme-picker-dropdown" ref={dropdownRef} onClick={(e) => e.stopPropagation()}>
          <For each={CHOICES}>
            {(option) => (
              <div
                class={`theme-picker-option${option.value === currentTheme() ? ' selected' : ''}`}
                data-theme-value={option.value}
                onClick={() => selectTheme(option)}
              >
                <span class="theme-picker-option-swatches">
                  <For each={option.swatches}>
                    {(color) => <span class="theme-swatch" style={{ background: color }}></span>}
                  </For>
                </span>
                <span class="theme-picker-option-label">{t(option.labelKey)}</span>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
