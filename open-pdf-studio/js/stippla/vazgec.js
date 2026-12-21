// Alt satırında "Vazgeç" düğmesi olan pencereye data-vazgec koyar; stil dosyası
// o pencerede sağ üstteki kapatma düğmesini gizler (ortak tasarım kuralı).
import { onMount, onCleanup } from 'solid-js';
import i18next from 'i18next';

const sade = (s) => String(s || '').trim().toLocaleLowerCase();

export function vazgecIzle(pencere) {
  let izleyici;
  onMount(() => {
    const el = pencere();
    const bak = () => {
      // Bazı upstream pencerelerinde metin çevrilmemiş: "Cancel", "Annuleren".
      const adlar = [sade(i18next.t('common:cancel')), 'cancel', 'annuleren'];
      const dugmeler = [...el.querySelectorAll('.modal-footer button, .confirm-dialog-buttons button')];
      const sira = dugmeler.findIndex((b) => adlar.includes(sade(b.textContent)));
      // "son": Vazgeç en sonda duruyor, ana düğme o zaman ilk düğmedir.
      const deger = sira < 0 ? null : sira === dugmeler.length - 1 && sira > 0 ? 'son' : '';
      if (deger === el.getAttribute('data-vazgec')) return;
      if (deger === null) el.removeAttribute('data-vazgec'); else el.setAttribute('data-vazgec', deger);
    };
    bak();
    izleyici = new MutationObserver(bak);
    izleyici.observe(el, { childList: true, subtree: true, characterData: true });
  });
  onCleanup(() => izleyici?.disconnect());
}
