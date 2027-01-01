/**
 * Bracelet sizes. A bracelet with a clasp is the wrist plus some slack; a closed bangle has no clasp,
 * so it is the hand that has to fit through it.
 */
import { parseDecimal } from './format';

/** Slack in centimetres. Two is the general rule Pandora gives in its own size guide. */
export const SLACK_CM = { snug: 1, comfortable: 2, loose: 3 } as const;
export type Fit = keyof typeof SLACK_CM;

export type Measured = 'wrist' | 'hand';
/** What a real wrist or hand can measure, children included, in centimetres. */
const LIMITS: Record<Measured, readonly [number, number]> = { wrist: [10, 26], hand: [13, 30] };

/** Reads "16,5", "16.5 cm" or 165 (millimetres). NaN when it can't be a wrist or a hand. */
export function readMeasure(what: Measured, typed: string): number {
  const value = parseDecimal(typed);
  const cm = value >= 100 || /mm\s*$/i.test(typed) ? value / 10 : value;
  const [low, high] = LIMITS[what];
  return cm >= low && cm <= high ? cm : Number.NaN;
}

export const braceletCm = (wristCm: number, fit: Fit): number => wristCm + SLACK_CM[fit];

/** The smallest inner diameter that lets the hand through. */
export const bangleDiameterMm = (handCm: number): number => (handCm * 10) / Math.PI;

/**
 * Pandora's table for its rigid Moments bracelet: the wrists it gives for each size. Between two
 * rows its guide says to take the larger size.
 */
export const PANDORA_RIGID = [
  { from: 13, to: 14, size: 15 },
  { from: 15, to: 16, size: 17 },
  { from: 17, to: 18, size: 19 },
  { from: 19, to: 20, size: 21 },
] as const;

export const pandoraRigid = (wristCm: number): number | null =>
  wristCm < PANDORA_RIGID[0].from
    ? null
    : (PANDORA_RIGID.find(({ to }) => wristCm <= to)?.size ?? null);
