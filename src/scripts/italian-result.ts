/** The Italian result: one numbering, so the size, the Pandora number and the same ring abroad. */

import { SIZER_MESSAGES } from '../i18n/sizer-messages';
import { COIN_EUR2_MM } from '../lib/calibration';
import { formatter } from '../lib/format';
import { pandoraSize } from '../lib/italy';
import { sizeFromCircumference } from '../lib/sizes';
import type { SizerParts } from './ring-sizer';

export function italianParts(root: HTMLElement): SizerParts {
  const one = <T extends Element>(selector: string): T => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`Ring sizer markup is missing ${selector}`);
    return el;
  };
  const setText = (selector: string, text: string): void => {
    one<HTMLElement>(selector).textContent = text;
  };
  const format = formatter(',');

  return {
    messages: SIZER_MESSAGES.it,
    format,
    sizeName: (circumferenceMm) => `misura ${sizeFromCircumference(circumferenceMm).aro.aro}`,
    coinMm: () => COIN_EUR2_MM,
    renderResult(circumferenceMm) {
      const size = sizeFromCircumference(circumferenceMm);
      setText('[data-r-size]', String(size.aro.aro));
      const between = one<HTMLElement>('[data-r-between]');
      between.hidden = !size.aro.between;
      if (size.aro.between) {
        const [low, high] = size.aro.between;
        between.textContent = `Sei tra la ${low} e la ${high}. Nel dubbio scegli la ${high}, soprattutto se l'anello ha la fascia larga.`;
      }
      const out = one<HTMLElement>('[data-r-out]');
      out.hidden = !size.outOfRange;
      out.textContent = size.outOfRange
        ? "Questa misura non è tra quelle che le gioiellerie hanno di solito disponibili. Spesso però l'anello si può ordinare su misura."
        : '';
      setText('[data-r-diameter]', `${format(size.diameterMm)} mm`);
      setText('[data-r-circumference]', `${format(circumferenceMm)} mm`);
      setText('[data-r-circumference-cm]', `${format(circumferenceMm / 10)} cm`);
      setText('[data-r-iso]', String(size.iso));
      setText('[data-r-pandora]', pandoraSize(circumferenceMm));
      setText('[data-r-us]', size.us);
      setText('[data-r-uk]', `≈ ${size.uk}`);
    },
  };
}
