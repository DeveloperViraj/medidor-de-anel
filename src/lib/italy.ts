/**
 * Italian ring sizes, for the pages under /it.
 *
 * Italy numbers rings one way: the inner circumference in mm minus 40, in whole numbers. Read on
 * Italian jewellers' own tables, 1 January 2027: Affide, Marco Gerbella, Oro in Euro, Joy Gioielli,
 * Miluna and Oreste Troso agree within 0.1 mm of diameter. Pandora's Italian guide lists its own
 * number (the circumference itself, 44 to 64 in twos) beside the Italian one: 54 is a 14.
 *
 * People arrive with a number and no idea which system it belongs to ("misura anello 54 a cosa
 * corrisponde"). Italian and European numbers never meet, so the number itself settles it.
 */

import { circumferenceFromSystem, type SizeSystem } from './sizes';

/** What the converter offers. The Italian size is the Brazilian standard aro under another name. */
export type ItalianSystem = Extract<SizeSystem, 'aro' | 'eu' | 'us' | 'uk' | 'diameter'>;

export interface Reading {
  /** The system the number was read in, which may not be the one selected. */
  system: ItalianSystem;
  /** NaN when the input is not a size in any system it could belong to. */
  circumferenceMm: number;
}

/** Italian size 1, the first row of the longest table read. Smaller rings have no Italian number. */
const MIN_CIRCUMFERENCE_MM = 41;
/** The last Italian number read as one: past the tables, and well short of the first European one. */
const MAX_ITALIAN_SIZE = 36;

function circumferenceOf(system: ItalianSystem, input: string): number {
  const mm = circumferenceFromSystem(system, input);
  if (mm < MIN_CIRCUMFERENCE_MM) return Number.NaN;
  return system === 'aro' && mm > MAX_ITALIAN_SIZE + 40 ? Number.NaN : mm;
}

/** Halves exist ("14,5"); any other decimal is a measurement in mm, not a size. */
const isSizeNumber = (input: string): boolean =>
  Number.isInteger(Number(input.trim().replace(',', '.')) * 2);

/**
 * Reads a size. An Italian number typed as European, or the reverse, is read as what it is, and so
 * is a diameter ("17,2") typed as either.
 */
export function readSize(system: ItalianSystem, input: string): Reading {
  const chosen = circumferenceOf(system, input);
  if (system !== 'aro' && system !== 'eu') return { system, circumferenceMm: chosen };
  const candidates: ItalianSystem[] =
    system === 'aro'
      ? isSizeNumber(input)
        ? ['aro', 'eu']
        : ['diameter', 'eu']
      : Number.isInteger(Number(input.trim().replace(',', '.')))
        ? ['eu', 'aro']
        : ['eu', 'diameter'];
  for (const candidate of candidates) {
    const circumferenceMm = circumferenceOf(candidate, input);
    if (!Number.isNaN(circumferenceMm)) return { system: candidate, circumferenceMm };
  }
  return { system, circumferenceMm: Number.NaN };
}

/** Pandora's Italian table: its own number and the US size it prints beside it. */
export const PANDORA_TABLE: readonly { size: number; us: string }[] = [
  { size: 44, us: '3' },
  { size: 46, us: '3¾' },
  { size: 48, us: '4½' },
  { size: 50, us: '5' },
  { size: 52, us: '6' },
  { size: 54, us: '7' },
  { size: 56, us: '7½' },
  { size: 58, us: '8½' },
  { size: 60, us: '9' },
  { size: 62, us: '10' },
  { size: 64, us: '10½' },
];

/** The Pandora size for a ring: the nearest one not smaller, or in words past the table's ends. */
export function pandoraSize(circumferenceMm: number): string {
  // Rounded like the Italian and European numbers shown beside it, so the three never disagree.
  const iso = Math.round(circumferenceMm);
  if (iso < PANDORA_TABLE[0].size - 1) return 'sotto la 44';
  const row = PANDORA_TABLE.find(({ size }) => size >= iso);
  return row ? String(row.size) : 'oltre la 64';
}
