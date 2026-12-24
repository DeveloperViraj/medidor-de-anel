/**
 * Which aro to order in each shop for a measured ring, read from the shop's own table. The tables
 * were read on the shops' pages in December 2026 (Vivara's in October), so recheck a shop before
 * changing its rows or its copy.
 *
 * - Alianças Imperiais: the printable gauge linked from /medidor-de-anel-e-aliancas, measured on its
 *   A4 page: aro 10 sits 50.15 mm from the slot and each aro adds 1.00 mm. Scale A. Sold from 11 to 35.
 * - Ivan Joias: /tabela-de-aros, "diâmetro interno" in cm, aro 11 to 35. A diameter table.
 * - Monte Carlo: "Como descubro meu tamanho?" in its help centre, 5,00 cm = 10 to 7,00 cm = 30.
 * - Pandora: "Guia de tamanhos de anéis", columns "Aro BR" and "Europa" (aro + 40).
 * - Rommanel: /institucional/guia-de-medidas, inner diameter in mm, even numbers 2 to 34 only.
 * - Vivara: "Guia de medidas" on the product pages, 4,5 cm = aro 5 to 7,0 cm = aro 30.
 */

import {
  circumferenceFromAro,
  circumferenceFromDiameter,
  diameterFromCircumference,
  isBetweenSizes,
} from './sizes';

export type ShopId =
  'aliancas-imperiais' | 'ivan-joias' | 'monte-carlo' | 'pandora' | 'rommanel' | 'vivara';

/** One size the shop lists: its number and the ring's inner circumference in mm. */
export interface ShopRow {
  aro: number;
  circumferenceMm: number;
}

export interface Shop {
  id: ShopId;
  name: string;
  /** How the answer starts: "Na Monte Carlo, peça o…". */
  at: string;
  /** Every size in the shop's table, smallest first. */
  rows: readonly ShopRow[];
  /** Why the number is the same as this site's, or different. */
  note: string;
  /** True when the shop also labels sizes by the European number (circumference in mm). */
  european?: boolean;
}

const standardRows = (aros: readonly number[]): ShopRow[] =>
  aros.map((aro) => ({ aro, circumferenceMm: circumferenceFromAro(aro) }));

const diameterRows = (first: number, step: number, diametersMm: readonly number[]): ShopRow[] =>
  diametersMm.map((diameter, i) => ({
    aro: first + i * step,
    circumferenceMm: circumferenceFromDiameter(diameter),
  }));

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** In alphabetical order, partners or not: the page lists them exactly like this. */
export const SHOPS: readonly Shop[] = [
  {
    id: 'aliancas-imperiais',
    name: 'Alianças Imperiais',
    at: 'Na Alianças Imperiais',
    rows: standardRows(range(11, 35)),
    note: 'Mesma numeração deste medidor: no medidor para imprimir da loja, o aro 16 fica com 5,6\u00a0cm de volta.',
  },
  {
    id: 'ivan-joias',
    name: 'Ivan Joias',
    at: 'Na Ivan Joias',
    rows: diameterRows(
      11,
      1,
      [
        15.2, 15.6, 15.9, 16.2, 16.5, 16.9, 17.3, 17.6, 18.0, 18.3, 18.6, 19.0, 19.3, 19.6, 19.9,
        20.3, 20.6, 20.9, 21.3, 21.6, 22.0, 22.4, 22.7, 23.0, 23.3,
      ],
    ),
    note: 'A loja numera pelo diâmetro: o aro 16 dela tem 16,9\u00a0mm por dentro, e o deste medidor tem 17,8\u00a0mm.',
  },
  {
    id: 'monte-carlo',
    name: 'Monte Carlo',
    at: 'Na Monte Carlo',
    rows: standardRows(range(10, 30)),
    note: 'Mesma numeração deste medidor: na tabela da loja, 5,6\u00a0cm de volta é o aro 16.',
  },
  {
    id: 'pandora',
    name: 'Pandora',
    at: 'Na Pandora',
    rows: standardRows([4, 6, 8, ...range(9, 20), 22, 24]),
    note: 'O aro da marca é igual ao deste medidor. O número entre parênteses é o europeu (aro mais 40), que a Pandora também usa: os dois são o mesmo tamanho.',
    european: true,
  },
  {
    id: 'rommanel',
    name: 'Rommanel',
    at: 'Na Rommanel',
    rows: diameterRows(
      2,
      2,
      [
        12.25, 12.95, 13.6, 14.3, 15, 15.65, 16.3, 16.96, 17.65, 18.35, 19, 19.7, 20.4, 21.1, 21.8,
        22.46, 23.15,
      ],
    ),
    note: 'A marca numera pelo diâmetro e só com números pares: o aro 16 dela tem 17,0\u00a0mm por dentro, e o deste medidor tem 17,8\u00a0mm.',
  },
  {
    id: 'vivara',
    name: 'Vivara',
    at: 'Na Vivara',
    rows: standardRows(range(5, 30)),
    note: 'Mesma numeração deste medidor: no guia da loja, 5,6\u00a0cm de volta é o aro 16.',
  },
];

export type ShopAnswer =
  /**
   * One size fits. `tight` when it is noticeably smaller than the ring, which only happens in tables
   * that skip numbers; `next` is then the size above, if the shop has one.
   */
  | { kind: 'fit'; row: ShopRow; tight: boolean; next?: ShopRow }
  /** Close to halfway between two sizes the shop sells. */
  | { kind: 'between'; low: ShopRow; high: ShopRow }
  /** Smaller or larger than anything in the shop's table. */
  | { kind: 'outside'; first: ShopRow; last: ShopRow };

/**
 * How much smaller around a size can be before the page says so. Above the 0.38 mm that rounding
 * down reaches on a table with every number, so it is about the skipped ones.
 */
const TIGHT_MM = 0.4;

/**
 * The size to order in a shop. "Between" follows the same rule as the main result (within a fifth
 * of a step of the midpoint), measured on the shop's own steps: Rommanel's are two aros wide.
 */
export function sizeInShop(circumferenceMm: number, rows: readonly ShopRow[]): ShopAnswer {
  const first = rows[0];
  const last = rows[rows.length - 1];
  const fit = (row: ShopRow): ShopAnswer => {
    const tight = circumferenceMm - row.circumferenceMm > TIGHT_MM;
    return { kind: 'fit', row, tight, next: tight ? rows[rows.indexOf(row) + 1] : undefined };
  };
  const above = rows.findIndex((row) => row.circumferenceMm > circumferenceMm);

  if (above === 0 || above === -1) {
    // Past either end there is no pair to sit between, so the edge size fits only when the
    // measurement is as close to it as "fit" asks for elsewhere in the table.
    const [edge, next] = above === 0 ? [first, rows[1]] : [last, rows[rows.length - 2]];
    const step = Math.abs(next.circumferenceMm - edge.circumferenceMm);
    const past = Math.abs(circumferenceMm - edge.circumferenceMm) / step;
    return past < 0.5 && !isBetweenSizes(past) ? fit(edge) : { kind: 'outside', first, last };
  }

  const low = rows[above - 1];
  const high = rows[above];
  const position =
    (circumferenceMm - low.circumferenceMm) / (high.circumferenceMm - low.circumferenceMm);
  if (isBetweenSizes(position)) return { kind: 'between', low, high };
  return fit(position < 0.5 ? low : high);
}

/** The shop's number for a size, as the page shows it: "aro 16", or "aro 16 (56)" for Pandora. */
export const shopNumber = (shop: Shop, row: ShopRow): string =>
  shop.european ? `${row.aro} (${Math.round(row.circumferenceMm)})` : String(row.aro);

export const rowDiameterMm = (row: ShopRow): number =>
  diameterFromCircumference(row.circumferenceMm);

export function shopById(id: string): Shop | undefined {
  return SHOPS.find((shop) => shop.id === id);
}

/**
 * The shop named in a link like /?loja=rommanel, which a reseller can send so the picker starts on
 * their shop. Anything that is not one of ours is ignored.
 */
export function shopFromQuery(search: string): ShopId | undefined {
  const value = new URLSearchParams(search).get('loja')?.trim().toLowerCase();
  return value ? shopById(value)?.id : undefined;
}
