import { createSignal, Show, For, onMount } from 'solid-js';
import Dialog from '../Dialog.jsx';
import { closeDialog } from '../../stores/dialogStore.js';
import { useTranslation } from '../../../i18n/useTranslation.js';
import { getAppVersion, getOsInfo } from '../../../core/platform.js';
import { openExtern } from '../../../core/extern-openen.js';
import { yeniKonu } from '../../../stippla/baglantilar.js';
import { st } from '../../../stippla/metinler.js';
import GizlilikNotu from '../../../stippla/GizlilikNotu.jsx';

const MAX_MESSAGE = 5000;
const MIN_MESSAGE = 10;

const CATEGORIEEN = ['general', 'bug', 'feature'];

// Stippla: this window sends nothing itself. It opens a filled-in new issue on
// the GitHub page of Folio in the browser; the user posts it there. The issue
// is public, so there is no name or e-mail address in it.
//
// `props.data` mag het venster vooraf invullen (bv. de melding over een
// virusscanner, help/virusscanner-melding.js): `category`, `message`, en een
// `hint` die boven het bericht zegt wat erin moet staan.
export default function FeedbackDialog(props) {
  const { t } = useTranslation('dialogs');
  const vooraf = props?.data || {};

  const [category, setCategory] = createSignal(CATEGORIEEN.includes(vooraf.category) ? vooraf.category : 'general');
  const [message, setMessage] = createSignal(typeof vooraf.message === 'string' ? vooraf.message.slice(0, MAX_MESSAGE) : '');
  const [version, setVersion] = createSignal('');
  const [os, setOs] = createSignal('');
  // null, or the text that says what to do on the page that opened
  const [opened, setOpened] = createSignal(null);

  onMount(async () => {
    setVersion((await getAppVersion()) || '');
    try {
      const o = await getOsInfo();
      setOs([o.name, o.version, o.arch].filter(Boolean).join(' '));
    } catch { /* the issue then says "?" */ }
  });

  const close = () => closeDialog('feedback');

  const length = () => message().trim().length;
  const canSubmit = () => length() >= MIN_MESSAGE && message().length <= MAX_MESSAGE;
  const charCountWarning = () => message().length >= 4500;

  function resetForm() {
    setCategory('general');
    setMessage('');
    setOpened(null);
  }

  async function handleSubmit() {
    if (!canSubmit()) return;
    const konu = yeniKonu({ category: category(), message: message(), version: version(), os: os() });
    let next = 'gb.bitir';
    if (konu.shortened) {
      try {
        await navigator.clipboard.writeText(konu.body);
        next = 'gb.pano';
      } catch {
        next = 'gb.kisa';
      }
    }
    await openExtern(konu.url);
    setOpened(next);
  }

  const categories = [
    { key: 'general', label: () => t('feedback.categoryGeneral') },
    { key: 'bug', label: () => t('feedback.categoryBug') },
    { key: 'feature', label: () => t('feedback.categoryFeature') },
  ];

  return (
    <Dialog
      title={t('feedback.title')}
      dialogClass="feedback-dialog"
      onClose={close}
    >
      <Show when={opened()} fallback={
        <div class="feedback-form">
          <GizlilikNotu />

          {/* Category */}
          <div class="feedback-section">
            <div class="feedback-categories">
              <For each={categories}>
                {(cat) => (
                  <button
                    class={`feedback-category-btn${category() === cat.key ? ' active' : ''}`}
                    onClick={() => setCategory(cat.key)}
                  >
                    {cat.label()}
                  </button>
                )}
              </For>
            </div>
          </div>

          {/* Message */}
          <div class="feedback-section">
            <Show when={vooraf.hint}>
              <div class="feedback-label">{vooraf.hint}</div>
            </Show>
            <textarea
              class="feedback-message"
              placeholder={t('feedback.messagePlaceholder')}
              maxLength={MAX_MESSAGE}
              value={message()}
              onInput={(e) => setMessage(e.target.value)}
            />
            <div class={`feedback-char-count${charCountWarning() ? ' warning' : ''}`}>
              {message().length} / {MAX_MESSAGE}
            </div>
          </div>

          <div class="feedback-label">{st('gb.acik')}</div>
          <Show when={!canSubmit()}>
            <div class="feedback-label">{st('gb.enAz', { n: MIN_MESSAGE })}</div>
          </Show>

          <button
            class="feedback-submit-btn"
            disabled={!canSubmit()}
            onClick={handleSubmit}
          >
            {st('gb.gonder')}
          </button>
        </div>
      }>
        <div class="feedback-success">
          <h3>{st('gb.acildi')}</h3>
          <p>{st(opened())}</p>
          <button class="feedback-submit-btn" onClick={resetForm}>
            {t('feedback.sendAnother')}
          </button>
        </div>
      </Show>
    </Dialog>
  );
}
