/** The English and French results: one local size, and the same ring in the other numberings. */

import { SIZER_MESSAGES } from '../i18n/sizer-messages';
import type { PlainResultLang, ResultCell } from '../i18n/sizer-result';
import { COIN_EUR2_MM, COIN_QUARTER_MM } from '../lib/calibration';
import { sizeIn, type LocalSize } from '../lib/countries';
import { formatter } from '../lib/format';
import { chinaText } from '../lib/listing';
import { sizeFromCircumference } from '../lib/sizes';
import type { SizerParts } from './ring-sizer';

interface Local {
  decimal: '.' | ',';
  coinMm: number;
  size: (circumferenceMm: number) => LocalSize;
  name: (size: string) => string;
  between: (low: string, high: string) => string;
  outOfRange: string;
}

const LOCAL: Record<PlainResultLang, Local> = {
  en: {
    decimal: '.',
    coinMm: COIN_QUARTER_MM,
    size: (circumferenceMm) => sizeIn('us', circumferenceMm),
    name: (size) => `US size ${size}`,
    between: (low, high) =>
      `You are between ${low} and ${high}. If in doubt, take ${high}, especially for a wide band.`,
    outOfRange: 'Shops rarely keep this size in stock, but many can make a ring to order.',
  },
  fr: {
    decimal: ',',
    coinMm: COIN_EUR2_MM,
    // The French size is the circumference itself, 40 more than the Italian number.
    size: (circumferenceMm) => {
      const { iso, aro, outOfRange } = sizeFromCircumference(circumferenceMm);
      const [low, high] = aro.between ?? [];
      return {
        size: String(iso),
        between:
          low === undefined || high === undefined ? null : [String(low + 40), String(high + 40)],
        outOfRange,
      };
    },
    name: (size) => `taille ${size}`,
    between: (low, high) =>
      `Vous êtes entre le ${low} et le ${high}. Dans le doute, prenez le ${high}, surtout pour un anneau large.`,
    outOfRange:
      "Les bijouteries ont rarement cette taille en stock, mais beaucoup d'entre elles peuvent faire la bague sur mesure.",
  },
};

function cell(id: ResultCell, circumferenceMm: number): string {
  const size = sizeFromCircumference(circumferenceMm);
  switch (id) {
    case 'us':
      return size.us;
    case 'uk':
      return `≈ ${size.uk}`;
    case 'eu':
      return String(size.iso);
    case 'it':
      return String(size.aro.aro);
    case 'china':
      return chinaText(circumferenceMm);
    case 'inches':
      return `${(size.diameterMm / 25.4).toFixed(2)} in`;
  }
}

export function intlParts(root: HTMLElement, lang: PlainResultLang): SizerParts {
  const one = (selector: string): HTMLElement => {
    const el = root.querySelector<HTMLElement>(selector);
    if (!el) throw new Error(`Ring sizer markup is missing ${selector}`);
    return el;
  };
  const local = LOCAL[lang];
  const format = formatter(local.decimal);

  return {
    messages: SIZER_MESSAGES[lang],
    format,
    sizeName: (circumferenceMm) => local.name(local.size(circumferenceMm).size),
    coinMm: () => local.coinMm,
    renderResult(circumferenceMm) {
      const { size, between, outOfRange } = local.size(circumferenceMm);
      one('[data-r-size]').textContent = size;
      one('[data-r-between]').hidden = !between;
      if (between) one('[data-r-between]').textContent = local.between(...between);
      one('[data-r-out]').hidden = !outOfRange;
      one('[data-r-out]').textContent = outOfRange ? local.outOfRange : '';
      one('[data-r-diameter]').textContent = `${format(circumferenceMm / Math.PI)} mm`;
      one('[data-r-circumference]').textContent = `${format(circumferenceMm)} mm`;
      one('[data-r-circumference-cm]').textContent = `${format(circumferenceMm / 10)} cm`;
      for (const el of root.querySelectorAll<HTMLElement>('[data-r-cell]'))
        el.textContent = cell(el.dataset.rCell as ResultCell, circumferenceMm);
    },
  };
}
