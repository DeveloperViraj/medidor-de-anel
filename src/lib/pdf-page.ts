/**
 * What every printable here starts with: one A4 page that asks to be printed at 100%, a heading, and
 * a bank card outline with a 10 cm ruler to check that the printer kept the size.
 *
 * Everything sits inside 12-198 mm across and 12-268 mm down, so the same file also prints
 * correctly on US Letter (215.9 × 279.4 mm).
 */

import { jsPDF } from 'jspdf';
import { CARD_LONG_MM, CARD_SHORT_MM } from './calibration';

export type Rgb = [number, number, number];

export const LEFT = 12;
export const RIGHT = 198;
export const INK: Rgb = [36, 27, 48];
export const MUTED: Rgb = [96, 88, 110];
export const ACCENT: Rgb = [127, 31, 51];

export interface PageWords {
  title: string;
  subject: string;
  tagline: string;
  /** The yellow bar: print at 100%. */
  scaleNote: string;
  check: {
    title: string;
    card: string;
    cardNote: string;
    steps: readonly [string, string, string];
  };
}

interface TextOptions {
  bold?: boolean;
  color?: Rgb;
  align?: 'left' | 'center' | 'right';
}

export interface Page {
  doc: jsPDF;
  text: (value: string, x: number, y: number, size: number, opts?: TextOptions) => void;
  /** Wrapped muted text. Returns where the next line would start. */
  paragraph: (value: string, x: number, y: number, width: number, size: number) => number;
  /** The baseline of the ruler: everything below it is free. */
  rulerY: number;
}

/** The two ways every sheet writes words. */
export function writer(doc: jsPDF): Pick<Page, 'text' | 'paragraph'> {
  const text = (value: string, x: number, y: number, size: number, opts: TextOptions = {}) => {
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? INK));
    doc.text(value, x, y, { align: opts.align ?? 'left' });
  };
  const paragraph = (value: string, x: number, y: number, width: number, size: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...MUTED);
    const lines = doc.splitTextToSize(value, width) as string[];
    doc.text(lines, x, y, { lineHeightFactor: 1.35 });
    return y + lines.length * size * 0.3528 * 1.35;
  };
  return { text, paragraph };
}

export function startPage(words: PageWords, siteDomain: string): Page {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  doc.setProperties({
    title: words.title,
    subject: words.subject,
    creator: siteDomain,
  });
  // Asks viewers that honour it (Acrobat, many printers) to print at 100%.
  doc.viewerPreferences({ PrintScaling: 'None' });

  const { text, paragraph } = writer(doc);

  // ---- Header -------------------------------------------------------------------------------
  text(words.title, LEFT, 17, 17, { bold: true });
  text(`${siteDomain} · ${words.tagline}`, RIGHT, 17, 9, { color: MUTED, align: 'right' });
  doc.setFillColor(255, 244, 214);
  doc.setDrawColor(214, 170, 72);
  doc.setLineWidth(0.3);
  doc.roundedRect(LEFT, 21, RIGHT - LEFT, 9, 1.5, 1.5, 'FD');
  text(words.scaleNote, LEFT + 3, 26.8, 8.6, { bold: true });

  // ---- 1. Check the print -------------------------------------------------------------------
  text(words.check.title, LEFT, 37, 11, { bold: true, color: ACCENT });
  const cardTop = 40;
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.roundedRect(LEFT, cardTop, CARD_LONG_MM, CARD_SHORT_MM, 3, 3, 'S');
  text(words.check.card, LEFT + CARD_LONG_MM / 2, cardTop + 24, 10, {
    bold: true,
    align: 'center',
  });
  text(words.check.cardNote, LEFT + CARD_LONG_MM / 2, cardTop + 30, 8, {
    color: MUTED,
    align: 'center',
  });

  // A 10 cm ruler under the card.
  const rulerY = cardTop + CARD_SHORT_MM + 8;
  doc.setLineWidth(0.25);
  doc.line(LEFT, rulerY, LEFT + 100, rulerY);
  for (let mm = 0; mm <= 100; mm++) {
    const length = mm % 10 === 0 ? 4 : mm % 5 === 0 ? 2.6 : 1.5;
    doc.line(LEFT + mm, rulerY, LEFT + mm, rulerY - length);
    if (mm % 10 === 0) text(String(mm / 10), LEFT + mm, rulerY + 3.4, 7, { align: 'center' });
  }
  text('cm', LEFT + 103, rulerY + 3.4, 7, { color: MUTED });

  const noteX = LEFT + CARD_LONG_MM + 8;
  const noteWidth = RIGHT - noteX;
  let y = cardTop + 1;
  for (const step of words.check.steps) y = paragraph(step, noteX, y + 2, noteWidth, 9);

  return { doc, text, paragraph, rulerY };
}
