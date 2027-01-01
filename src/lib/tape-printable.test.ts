import { describe, expect, it } from 'vitest';
import { CARD_LONG_MM } from './calibration';
import { buildTape, STRIP_CM, STRIPS, TAPE_CM } from './tape-printable';

const POINTS = 72 / 25.4;

describe.each(['pt', 'es'] as const)('printable tape measure (%s)', (lang) => {
  const pdf = new TextDecoder('latin1').decode(buildTape('medidordeanel.com', lang));
  /** Upright lines, in mm from the left edge of the page, with the height they start at. */
  const upright = [...pdf.matchAll(/(-?[\d.]+) (-?[\d.]+) m\s+(-?[\d.]+) (-?[\d.]+) l/g)]
    .map((m) => m.slice(1).map((n) => Number(n) / POINTS) as [number, number, number, number])
    .filter(([x1, , x2]) => Math.abs(x1 - x2) < 0.001)
    .map(([x, y1, , y2]) => ({ x, top: Math.max(y1, y2), length: Math.abs(y1 - y2) }));

  it('is one landscape A4 page that asks to be printed at 100%', () => {
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1);
    expect(pdf).toMatch(/\/MediaBox \[0 0 841\.8\d+ 595\.2\d+\]/);
    expect(pdf).toContain('/PrintScaling /None');
  });

  it('has a mark at every millimetre of every strip, longer at each centimetre', () => {
    const tops = [...new Set(upright.map(({ top }) => top.toFixed(2)))].map(Number);
    const strips = tops.filter(
      (top) => upright.filter((l) => Math.abs(l.top - top) < 0.02).length > 200,
    );
    expect(strips).toHaveLength(STRIPS);
    for (const top of strips) {
      const marks = upright.filter((l) => Math.abs(l.top - top) < 0.02 && l.length < 7);
      expect(marks).toHaveLength(STRIP_CM * 10 + 1);
      const zero = Math.min(...marks.map(({ x }) => x));
      const sorted = [...marks].sort((a, b) => a.x - b.x);
      sorted.forEach(({ x, length }, mm) => {
        expect(x - zero).toBeCloseTo(mm, 2);
        expect(length).toBeCloseTo(mm % 10 === 0 ? 6 : mm % 5 === 0 ? 4.4 : 2.8, 2);
      });
    }
  });

  it('numbers every centimetre once, in order', () => {
    const numbers = [...pdf.matchAll(/\((\d+)\) Tj/g)].map((m) => Number(m[1]));
    expect(numbers).toEqual(Array.from({ length: TAPE_CM }, (_, i) => i + 1));
  });

  it('puts the card mark one card away from zero', () => {
    const zero = Math.min(...upright.map(({ x }) => x));
    const full = upright.filter(
      ({ x, length }) => length > 15 && Math.abs(x - zero - CARD_LONG_MM) < 0.01,
    );
    expect(full).toHaveLength(1);
  });

  it('keeps the scale on the paper, on A4 and on US Letter', () => {
    const xs = upright.map(({ x }) => x);
    const left = Math.min(...xs);
    const right = Math.max(...xs);
    // Centred, so a program that centres the page on Letter cuts both sides equally.
    expect(left).toBeCloseTo(297 - right, 1);
    const cut = 297 - 279.4;
    const margin = 6.4; // what common printers can't reach
    expect(left - cut / 2).toBeGreaterThan(margin);
    expect(right - cut / 2).toBeLessThan(279.4 - margin);
    // Placed at the left edge instead, only the glue tab may be lost.
    expect(left + STRIP_CM * 10).toBeLessThan(279.4 - margin);
    // PDF heights count from the bottom of an A4 page, 210 mm up.
    for (const { top, length } of upright) expect(210 - (top - length)).toBeLessThan(210 - margin);
  });
});
