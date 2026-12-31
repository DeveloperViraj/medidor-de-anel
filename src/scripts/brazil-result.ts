/**
 * The Portuguese result: the Brazilian aro, the same ring abroad, and the "Outra loja" test that
 * works out which table a shop uses from one row of it.
 */

import { SIZER_MESSAGES } from '../i18n/sizer-messages';
import { COIN_R1_MM } from '../lib/calibration';
import { formatCm, formatMm, parseDecimal } from '../lib/format';
import { sizeFromCircumference, storeAro } from '../lib/sizes';
import type { SizerParts } from './ring-sizer';

export function brazilParts(root: HTMLElement): SizerParts {
  const one = <T extends Element>(selector: string): T => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`Ring sizer markup is missing ${selector}`);
    return el;
  };
  const storeAroInput = one<HTMLInputElement>('[data-store-aro]');
  const storeMmInput = one<HTMLInputElement>('[data-store-mm]');
  const storeKind = one<HTMLSelectElement>('[data-store-kind]');
  const storeAnswer = one<HTMLElement>('[data-store-answer]');

  /** The circumference on screen, or null before the first result. */
  let current: number | null = null;

  function setText(selector: string, text: string): void {
    one<HTMLElement>(selector).textContent = text;
  }

  function renderSize(circumferenceMm: number): void {
    const size = sizeFromCircumference(circumferenceMm);
    setText('[data-r-aro]', String(size.aro.aro));
    const between = one<HTMLElement>('[data-r-between]');
    between.hidden = !size.aro.between;
    if (size.aro.between) {
      const [low, high] = size.aro.between;
      between.textContent = `Ficou entre o ${low} e o ${high}. Na dúvida, escolha o ${high}, principalmente em alianças.`;
    }
    const out = one<HTMLElement>('[data-r-out]');
    out.hidden = !size.outOfRange;
    out.textContent = size.outOfRange
      ? 'Esse tamanho fica fora da numeração comum (aro 5 a 35). Muitas lojas fazem sob encomenda.'
      : '';
    setText('[data-r-diameter]', `${formatMm(size.diameterMm)} mm`);
    setText('[data-r-circumference]', `${formatMm(size.circumferenceMm)} mm`);
    setText('[data-r-circumference-cm]', `${formatCm(size.circumferenceMm)} cm`);
    setText('[data-r-us]', size.us);
    setText('[data-r-iso]', String(size.iso));
    setText('[data-r-uk]', `≈ ${size.uk}`);
    setText('[data-r-it]', String(size.aro.aro));
    setText('[data-r-scale-b]', `aro ${size.aroScaleB}`);
  }

  function renderStoreAnswer(): void {
    storeAnswer.textContent = '';
    if (current === null) return;
    const aro = Number(storeAroInput.value.trim());
    const value = parseDecimal(storeMmInput.value);
    if (!storeAroInput.value.trim() || !storeMmInput.value.trim()) return;
    if (!Number.isInteger(aro) || aro < 1 || aro > 40) {
      storeAnswer.textContent = 'Digite o número do aro da loja, por exemplo 16.';
      return;
    }
    const choice = storeKind.value;
    const mm = choice === 'circumference-cm' ? value * 10 : value;
    const kind = choice === 'diameter' ? 'diameter' : 'circumference';
    const plausible = kind === 'diameter' ? mm >= 10 && mm <= 30 : mm >= 30 && mm <= 95;
    if (Number.isNaN(value) || !plausible) {
      storeAnswer.textContent = 'Essa medida não combina com o tipo escolhido. Confira a unidade.';
      return;
    }
    const answer = storeAro(current, { aro, mm, kind });
    const low = Math.floor(answer.aroExact);
    const close = Math.abs(answer.aroExact - low - 0.5) <= 0.2;
    const lead =
      answer.scale === 'A'
        ? 'Essa loja usa a tabela padrão (volta menos 40).'
        : answer.scale === 'B'
          ? 'Essa loja usa a tabela por diâmetro.'
          : 'Essa loja usa uma tabela própria.';
    const ask = close
      ? `Nela, você fica entre o ${low} e o ${low + 1}: na dúvida, peça o aro ${low + 1}.`
      : `Nela, peça o aro ${answer.aro}.`;
    storeAnswer.textContent = `${lead} ${ask}`;
  }

  for (const el of [storeAroInput, storeMmInput, storeKind]) {
    el.addEventListener('input', renderStoreAnswer);
  }

  return {
    messages: SIZER_MESSAGES.pt,
    format: formatMm,
    sizeName: (circumferenceMm) => `aro ${sizeFromCircumference(circumferenceMm).aro.aro}`,
    coinMm: () => COIN_R1_MM,
    renderResult(circumferenceMm) {
      current = circumferenceMm;
      renderSize(circumferenceMm);
      renderStoreAnswer();
    },
    onRestart() {
      storeAroInput.value = '';
      storeMmInput.value = '';
    },
  };
}
