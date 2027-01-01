/**
 * Ring numbers on import shops: Shein, AliExpress, Temu and foreign sellers on Shopee.
 *
 * A listing shows a bare number and seldom says whose it is. Read on AliExpress, 1 January 2027:
 * - Single rings are sold as 5 to 13. The size chart AliExpress shows on the product page (item
 *   1005012767094308) gives 7 = 54.4 mm around, which is the US size to 0.1 mm on every row from
 *   5 to 12. Three other single rings listed whole numbers in the same range, without a chart.
 * - Ring sets give the inner diameter instead: "mix size (15mm-19mm)" (item 1005009962583007).
 * - The same chart lists the numbers used in China and in Hong Kong, which are neither.
 * - Shein asks for a CAPTCHA, so its own table was not read. Shops, blogs and listings quote US
 *   numbers there; the page says "usually" and sends people to the listing's millimetres.
 * Sellers in Brazil list the aro, so a whole number from 9 up can also be just that.
 */

import {
  aroFromCircumference,
  circumferenceFromAro,
  circumferenceFromDiameter,
  circumferenceFromUs,
  diameterFromAroScaleB,
  parseUsSize,
  usFromCircumference,
} from './sizes';

export interface ChartRow {
  size: number;
  circumferenceMm: number;
  /** "China-Singapore-Japan" and "Hong Kong" in the chart. */
  china: number;
  hongKong: number;
}

/** AliExpress's chart. Its 13 and 14 have no Asian numbers, so they are left out. */
export const ALIEXPRESS_CHART: readonly ChartRow[] = [
  { size: 5, circumferenceMm: 49.3, china: 9, hongKong: 11 },
  { size: 6, circumferenceMm: 51.9, china: 12, hongKong: 13 },
  { size: 7, circumferenceMm: 54.4, china: 14, hongKong: 16 },
  { size: 8, circumferenceMm: 57, china: 16, hongKong: 18 },
  { size: 9, circumferenceMm: 59.5, china: 18, hongKong: 20 },
  { size: 10, circumferenceMm: 62.1, china: 20, hongKong: 22 },
  { size: 11, circumferenceMm: 64.6, china: 23, hongKong: 25 },
  { size: 12, circumferenceMm: 67.2, china: 25, hongKong: 27 },
];

/** What the number on a listing can be. `national` is the aro, and Italy's and Spain's size. */
export type ReadAs = 'us' | 'diameter' | 'national' | 'circumference';

export interface Reading {
  as: ReadAs;
  circumferenceMm: number;
}

const between = (value: number, low: number, high: number): boolean =>
  value >= low && value <= high;

const WORDS = /^(tamanho|tam|talla|taglia|misura|size|nº|n°|n|t)(?![a-z])[.:]?\s*/;

/**
 * Every ring the number could be, likeliest first for an import shop. "18mm" can only be a
 * diameter, "US 7" can only be American and "aro 18" only an aro, so the word or unit settles it.
 * Empty when nothing fits.
 */
export function readListing(input: string): Reading[] {
  const text = input
    .trim()
    .toLowerCase()
    .replace(/ee\.?\s*uu\.?/, 'us')
    .replace(WORDS, '');
  const isUs = /^(usa|us|eua)|(usa|us|eua)$/.test(text);
  const isAro = text.startsWith('aro');
  const isCm = /cm\.?$/.test(text);
  const isMm = isCm || /mm\.?$/.test(text);
  const bare = text
    .replace(/^(usa|us|eua|aro|#)|(usa|us|eua|[cm]m\.?)$/g, '')
    .trim()
    .replace(/[.,]$/, '');
  const number = Number(bare.replace(',', '.')) * (isCm ? 10 : 1);
  const us = parseUsSize(bare);
  const readings: Reading[] = [];

  // US sizes come in halves and quarters; 7.3 is a typo, not a size. AliExpress's chart ends at 14.
  if (!isMm && !isAro && between(us, 3, 14) && Number.isInteger(us * 4))
    readings.push({ as: 'us', circumferenceMm: circumferenceFromUs(us) });
  if (isUs || bare === '' || Number.isNaN(number)) return readings;

  // Sets start at 15 mm; 14 mm is a child's ring, so it has to say "mm".
  if (!isAro && between(number, isMm || !Number.isInteger(number) ? 14 : 15, 24))
    readings.push({ as: 'diameter', circumferenceMm: circumferenceFromDiameter(number) });
  if (!isMm && Number.isInteger(number) && between(number, 9, 35))
    readings.push({ as: 'national', circumferenceMm: circumferenceFromAro(number) });
  if (!isAro && between(number, 44, 76))
    readings.push({ as: 'circumference', circumferenceMm: number });
  return readings;
}

/**
 * The inner diameter, in mm, when a Brazilian seller's number comes from a diameter table instead:
 * the same aro is then a smaller ring.
 */
export const diameterTableMm = (circumferenceMm: number): number =>
  diameterFromAroScaleB(aroFromCircumference(circumferenceMm));

export interface Order {
  /** The US size to pick when the listing only has whole numbers. */
  whole: number;
  /** The nearest half size, for listings that have them. Equal to `whole` when that is nearest. */
  half: number;
  /** How much bigger around the whole size is than the ring, in mm; negative when it is tighter. */
  extraMm: number;
  /** Few listings go this far. */
  rare: boolean;
}

/** How far past a whole US size a ring may be and still take it: 0.64 mm tighter around. */
const SNUG = 0.25;

/**
 * The size to order for a ring. Between two whole sizes it goes up, because a ring that turns can
 * be worn and one that stops at the knuckle cannot. Null when import shops have nothing near.
 */
export function sizeToOrder(circumferenceMm: number): Order | null {
  const us = usFromCircumference(circumferenceMm);
  const floor = Math.floor(us);
  const whole = us - floor <= SNUG ? floor : floor + 1;
  if (!between(whole, 3, 14)) return null;
  return {
    whole,
    half: Math.round(us * 2) / 2,
    extraMm: circumferenceFromUs(whole) - circumferenceMm,
    rare: whole < 5 || whole > 12,
  };
}
