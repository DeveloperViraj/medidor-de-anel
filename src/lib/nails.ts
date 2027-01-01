/**
 * Nail lengths as salons in Mexico and much of Latin America number them. It is a habit, not a
 * standard: each salon, tip brand and teacher moves it a little, so the page always shows the
 * centimetres next to the number.
 *
 * Measured from where the nail stops touching the finger to its tip. 1 to 5 are the same in two
 * salon guides; 6 and 7 come from the first one, which carries on in the same steps of 4 mm.
 *  - https://shangmengnails.com/es/blogs/guides/nail-length-chart-size-guide
 *  - a 2022 post by the salon Mudalil Nail Truck on Facebook
 */
export const NAIL_LENGTHS = [
  { number: 1, mm: 4 },
  { number: 2, mm: 7 },
  { number: 3, mm: 10 },
  { number: 4, mm: 14 },
  { number: 5, mm: 18 },
  { number: 6, mm: 22 },
  { number: 7, mm: 26 },
] as const;

/** The printed bars: every half millimetre from a small pinky to a wide thumb. */
export const BAR_FROM_MM = 6.5;
export const BAR_TO_MM = 16;
export const barWidths = (): number[] =>
  Array.from({ length: (BAR_TO_MM - BAR_FROM_MM) * 2 + 1 }, (_, i) => BAR_FROM_MM + i / 2);
