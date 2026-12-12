/**
 * Partner shops paid through the Awin affiliate network. The publisher ID is not a secret: it is in
 * every tracking link. Shop facts quoted on the site were read on the shop's own pages on the date
 * given, so recheck them before changing the copy.
 */

export const AWIN_PUBLISHER_ID = 3138998;

export interface Partner {
  name: string;
  /** The advertiser's Awin ID (awinmid). */
  awinMerchantId: number;
  /** Where links land: rings in general, when the shop has such a page, and alianças. */
  pages: { aneis?: string; aliancas: string };
}

export const PARTNERS = {
  /**
   * Checked 1 Nov 2026: pairs with a separate aro per person (11 to 35), first exchange free within
   * 7 days. Checked 12 Dec 2026: scale A, from the printable gauge on its site (see shops.ts).
   */
  aliancasImperiais: {
    name: 'Alianças Imperiais',
    awinMerchantId: 106747,
    // Its only ring page is for rings made from old coins, so links go to alianças everywhere.
    pages: { aliancas: 'https://www.aliancasimperiais.com.br/alianca-de-casamento' },
  },
  /**
   * Checked 12 Dec 2026: scale A (5,60 cm = aro 16). Exchange within 30 days of delivery, first
   * one without postage, not for engraved pieces. Paid search on the brand is not allowed.
   */
  monteCarlo: {
    name: 'Monte Carlo',
    awinMerchantId: 100451,
    pages: {
      aneis: 'https://www.montecarlo.com.br/joias/aneis',
      aliancas: 'https://www.montecarlo.com.br/aliancas',
    },
  },
  /**
   * Checked 12 Dec 2026: diameter table (aro 16 = 1,69 cm across). Gold alianças without engraving
   * are resized free by up to two sizes for a year, when the piece allows it.
   */
  ivanJoias: {
    name: 'Ivan Joias',
    awinMerchantId: 124930,
    pages: {
      aneis: 'https://www.ivanjoias.com.br/joias/categorias/aneis',
      aliancas: 'https://www.ivanjoias.com.br/casamento/aliancas',
    },
  },
} as const satisfies Record<string, Partner>;

/**
 * An Awin tracking link that lands on `destination`. `clickref` names the placement, so Awin's
 * reports show which block on the site earned the sale.
 */
export function awinLink(partner: Partner, destination: string, clickref?: string): string {
  const url = new URL(destination);
  if (url.protocol !== 'https:') throw new Error(`Partner links must use https: ${destination}`);
  const params = [`awinmid=${partner.awinMerchantId}`, `awinaffid=${AWIN_PUBLISHER_ID}`];
  if (clickref) params.push(`clickref=${encodeURIComponent(clickref)}`);
  params.push(`ued=${encodeURIComponent(url.toString())}`);
  return `https://www.awin1.com/cread.php?${params.join('&')}`;
}
