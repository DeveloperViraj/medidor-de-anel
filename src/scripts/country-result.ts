/**
 * The Spanish result: the size in the country where the ring will be bought, and the same ring in
 * the others. The country is guessed from the device's time zone, on the device, and can be changed.
 */

import { SIZER_MESSAGES } from '../i18n/sizer-messages';
import { ABROAD, countryById, guessCountry, sizeIn, type Country } from '../lib/countries';
import { formatter } from '../lib/format';
import { sizeFromCircumference } from '../lib/sizes';
import { loadJson, saveJson } from '../lib/storage';
import { initRingSizer } from './ring-sizer';

const COUNTRY_KEY = 'mda:pais';

/** A link's country first, then the last one chosen, then a guess. */
function firstCountry(): Country {
  const linked = countryById(new URL(location.href).searchParams.get('pais'));
  if (linked) return linked;
  const saved = loadJson(COUNTRY_KEY);
  const known = countryById(typeof saved === 'string' ? saved : null);
  if (known) return known;
  return guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages);
}

export function initCountrySizer(root: HTMLElement): void {
  const one = <T extends Element>(selector: string): T => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`Ring sizer markup is missing ${selector}`);
    return el;
  };
  const setText = (selector: string, text: string): void => {
    one<HTMLElement>(selector).textContent = text;
  };
  const select = one<HTMLSelectElement>('[data-country]');
  let country = firstCountry();
  let format = formatter(country.decimal);
  select.value = country.id;

  function showCoin(): void {
    setText('[data-coin-name]', country.coin.name);
  }

  function renderResult(circumferenceMm: number): void {
    const { size, between, outOfRange } = sizeIn(country.numbering, circumferenceMm);
    const all = sizeFromCircumference(circumferenceMm);
    setText('[data-r-at]', country.at);
    setText('[data-r-word]', country.word);
    setText('[data-r-size]', size);
    const pair = one<HTMLElement>('[data-r-between]');
    pair.hidden = !between;
    if (between) {
      const [low, high] = between;
      pair.textContent = `Quedaste entre ${country.article} ${low} y ${country.article} ${high}. Ante la duda, elige ${country.article} ${high}, sobre todo si el anillo es ancho.`;
    }
    const out = one<HTMLElement>('[data-r-out]');
    out.hidden = !outOfRange;
    out.textContent = outOfRange
      ? 'Esta medida queda fuera de las tallas que las joyerías suelen tener listas. Muchas la hacen por encargo.'
      : '';
    setText('[data-r-diameter]', `${format(all.diameterMm)} mm`);
    setText('[data-r-circumference]', `${format(circumferenceMm)} mm`);
    setText('[data-r-circumference-cm]', `${format(circumferenceMm / 10)} cm`);
    for (const entry of ABROAD) {
      const text =
        entry.id === 'iso'
          ? String(all.iso)
          : entry.id === 'uk'
            ? `≈ ${all.uk}`
            : sizeIn(entry.id, circumferenceMm).size;
      setText(`[data-r-abroad="${entry.id}"]`, text);
    }
    setText('[data-r-note]', country.note);
  }

  const redraw = initRingSizer(root, {
    messages: SIZER_MESSAGES.es,
    format: (mm) => format(mm),
    sizeName: (circumferenceMm) =>
      `${country.word.toLowerCase()} ${sizeIn(country.numbering, circumferenceMm).size}`,
    coinMm: () => country.coin.mm,
    linkQuery: () => ({ pais: country.id }),
    renderResult,
  });
  showCoin();

  select.addEventListener('change', () => {
    country = countryById(select.value) ?? country;
    format = formatter(country.decimal);
    saveJson(COUNTRY_KEY, country.id);
    // A shared link's country would otherwise win again when the phone reloads the tab.
    const url = new URL(location.href);
    if (url.searchParams.has('pais')) {
      url.searchParams.set('pais', country.id);
      history.replaceState(history.state, '', url);
    }
    showCoin();
    redraw();
    // The new size appears further down the page, so screen readers are told about it here.
    const mm = Number(root.dataset.circumference);
    setText(
      '[data-country-status]',
      mm ? `${country.word} ${sizeIn(country.numbering, mm).size} ${country.at}` : '',
    );
  });
}
