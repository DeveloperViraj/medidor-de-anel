import { describe, expect, it } from 'vitest';
import { buildNailSheet, PLATE_MM } from './nail-printable';
import { BAR_FROM_MM, BAR_TO_MM, barWidths, NAIL_LENGTHS } from './nails';

const pdf = new TextDecoder('latin1').decode(buildNailSheet('medidordeanel.com'));
const POINTS = 72 / 25.4;
const PAGE_HEIGHT = 841.89;

/** Straight lines of the page, in mm from its top left corner. */
const lines = [...pdf.matchAll(/(-?[\d.]+) (-?[\d.]+) m\s+(-?[\d.]+) (-?[\d.]+) l/g)].map((m) => {
  const [x1, y1, x2, y2] = m.slice(1).map(Number) as [number, number, number, number];
  return {
    x1: x1 / POINTS,
    y1: (PAGE_HEIGHT - y1) / POINTS,
    x2: x2 / POINTS,
    y2: (PAGE_HEIGHT - y2) / POINTS,
  };
});
/** Filled rectangles: the width bars. */
const bars = [...pdf.matchAll(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) re\s+f\b/g)].map(
  (m) => Math.abs(Number(m[3])) / POINTS,
);

describe('printable nail sheet', () => {
  it('is one A4 page that asks to be printed at 100%', () => {
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1);
    expect(pdf).toMatch(/\/MediaBox \[0 0 595\.2\d+ 841\.8\d+\]/);
    expect(pdf).toContain('/PrintScaling /None');
  });

  it('draws every bar as wide as its number says', () => {
    const widths = barWidths();
    expect(widths[0]).toBe(BAR_FROM_MM);
    expect(widths.at(-1)).toBe(BAR_TO_MM);
    expect(bars).toHaveLength(widths.length);
    bars.forEach((width, i) => expect(width).toBeCloseTo(widths[i] as number, 2));
  });

  it('puts every length line at its own distance from the top of the notch', () => {
    // The centre line of each plate runs from zero, where the notch is deepest, up to the last mm.
    const centres = lines.filter(
      (l) => Math.abs(l.x1 - l.x2) < 0.001 && Math.abs(l.y1 - l.y2 - PLATE_MM) < 0.01,
    );
    expect(centres).toHaveLength(2);
    for (const { x1: centre, y1: zero } of centres) {
      const rungs = lines
        .filter(
          (l) =>
            Math.abs(l.y1 - l.y2) < 0.001 &&
            Math.abs((l.x1 + l.x2) / 2 - centre) < 0.01 &&
            l.x2 - l.x1 > 15 &&
            l.x2 - l.x1 < 25,
        )
        .map((l) => zero - l.y1);
      for (let mm = 1; mm <= PLATE_MM; mm++) {
        expect(rungs.filter((at) => Math.abs(at - mm) < 0.01).length, `${mm} mm`).toBe(
          NAIL_LENGTHS.some((row) => row.mm === mm) ? 2 : 1,
        );
      }
      // The notch starts at zero and only goes down, away from the scale.
      const notch = lines.filter(
        (l) => Math.hypot(l.x1 - l.x2, l.y1 - l.y2) < 1.2 && Math.abs(l.x1 - centre) < 11,
      );
      const near = notch.flatMap((l) => [l.y1, l.y2]).filter((y) => Math.abs(y - zero) < 6);
      expect(Math.min(...near)).toBeCloseTo(zero, 2);
    }
  });

  it('stays inside the part both A4 and US Letter can print', () => {
    for (const { x1, x2, y1, y2 } of lines) {
      expect(Math.min(x1, x2)).toBeGreaterThanOrEqual(11.99);
      expect(Math.max(x1, x2)).toBeLessThanOrEqual(198.01);
      expect(Math.max(y1, y2)).toBeLessThanOrEqual(268);
    }
  });
});
