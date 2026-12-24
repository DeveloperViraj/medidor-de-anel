/**
 * Behaviour for src/components/ShopPicker.astro: shows the number to order in the chosen shop and
 * keeps it in step with the measurement. The sizes come from src/lib/shops.ts (unit-tested).
 */

import { formatMm } from '../lib/format';
import {
  rowDiameterMm,
  shopById,
  shopFromQuery,
  shopNumber,
  sizeInShop,
  type Shop,
  type ShopRow,
} from '../lib/shops';
import { diameterFromCircumference } from '../lib/sizes';

interface Answer {
  lead: string;
  /** The number itself, or empty when the shop has no size to order. */
  figure: string;
  advice: string;
}

/** Spoken when "Outra loja" opens the test instead of an answer. */
const OTHER_SHOP_STATUS = 'Copie abaixo um aro da tabela da loja e a medida dele.';

/** "17,7 mm" */
const across = (row: ShopRow): string => `${formatMm(rowDiameterMm(row))}\u00a0mm`;

function answerFor(shop: Shop, circumferenceMm: number): Answer {
  const size = sizeInShop(circumferenceMm, shop.rows);
  if (size.kind === 'fit') {
    const next = size.next ? ` O seguinte é o ${size.next.aro}, com ${across(size.next)}.` : '';
    return {
      lead: `${shop.at}, peça o`,
      figure: `aro ${shopNumber(shop, size.row)}`,
      advice: size.tight
        ? `É o mais próximo, mas fica um pouco mais justo que a sua medida: tem ${across(size.row)} por dentro.${next}`
        : '',
    };
  }
  if (size.kind === 'between') {
    const { low, high } = size;
    return {
      lead: `${shop.at}, você fica entre o`,
      figure: `aro ${shopNumber(shop, low)} e o ${shopNumber(shop, high)}`,
      advice: `O ${low.aro} tem ${across(low)} por dentro e o ${high.aro} tem ${across(high)}. Na dúvida, peça o ${high.aro}, principalmente em alianças.`,
    };
  }
  const diameter = formatMm(diameterFromCircumference(circumferenceMm));
  return {
    lead: `${shop.at}, os tamanhos vão do aro ${size.first.aro} ao ${size.last.aro}, e a sua medida fica fora dessa faixa.`,
    figure: '',
    advice: `Pergunte à loja se ela faz sob encomenda, com ${diameter}\u00a0mm de diâmetro interno.`,
  };
}

/** Call before initRingSizer: a shared link (?c=56.0) sends its first result straight away. */
export function initShopPicker(picker: HTMLElement, sizer: HTMLElement): void {
  const one = <T extends Element>(scope: ParentNode, selector: string): T => {
    const el = scope.querySelector<T>(selector);
    if (!el) throw new Error(`Shop picker markup is missing ${selector}`);
    return el;
  };
  const panels = [...picker.querySelectorAll<HTMLElement>('[data-shop-panel]')];
  const status = one<HTMLElement>(picker, '[data-shop-status]');
  const choices = [...picker.querySelectorAll<HTMLInputElement>('input[name="shop"]')];

  /** The circumference on screen, or null when there is no result. */
  let current: number | null = null;

  // A link like /?loja=rommanel starts on that shop, so its answer shows with the first result.
  const linked = shopFromQuery(location.search);
  const preset = choices.find((input) => input.value === linked);
  if (preset) preset.checked = true;

  /** Fills the chosen shop's panel and returns the answer as one sentence. */
  function render(): string {
    const chosen = choices.find((input) => input.checked)?.value;
    for (const panel of panels) panel.hidden = panel.dataset.shopPanel !== chosen;
    const shop = chosen ? shopById(chosen) : undefined;
    if (!shop || current === null) return '';

    const panel = one<HTMLElement>(picker, `[data-shop-panel="${shop.id}"]`);
    const answer = answerFor(shop, current);
    one<HTMLElement>(panel, '[data-shop-lead]').textContent = answer.lead;
    one<HTMLElement>(panel, '[data-shop-figure]').textContent = answer.figure;
    const advice = one<HTMLElement>(panel, '[data-shop-advice]');
    advice.textContent = answer.advice;
    advice.hidden = !answer.advice;
    return [answer.figure ? `${answer.lead} ${answer.figure}.` : answer.lead, answer.advice]
      .filter(Boolean)
      .join(' ');
  }

  for (const input of choices) {
    input.addEventListener('change', () => {
      status.textContent = render() || OTHER_SHOP_STATUS;
    });
  }
  sizer.addEventListener('sizer:result', (event) => {
    current = (event as CustomEvent<number | null>).detail;
    // The spoken sentence belongs to the measurement it was made for.
    status.textContent = '';
    render();
  });
}
