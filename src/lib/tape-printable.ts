/**
 * The printable tape measure: 2 metres on one landscape page, as strips to cut out and glue. Words in
 * Portuguese and Spanish; the drawing is the same.
 *
 * The drawing is centred across the page on purpose. Printed at 100% on US Letter (279.4 x 215.9 mm),
 * an A4 page (297 x 210 mm) loses 8.8 mm on each side if the program centres it, or 17.6 mm on the
 * right if it doesn't. Either way the whole scale stays on the paper.
 */

import { jsPDF } from 'jspdf';
import type { Lang } from '../i18n/lang';
import { CARD_LONG_MM } from './calibration';
import { ACCENT, INK, MUTED, writer } from './pdf-page';

export const STRIPS = 8;
/** Centimetres on each strip. */
export const STRIP_CM = 25;
export const TAPE_CM = STRIPS * STRIP_CM;

/** Past the last mark of a strip, for the next one to be glued on. */
const TAB_MM = 8;
const WIDTH = STRIP_CM * 10 + TAB_MM;
const LEFT = (297 - WIDTH) / 2;
const RIGHT = LEFT + WIDTH;
const STRIP_HEIGHT = 18;
const STRIPS_TOP = 49;

interface TapeWords {
  title: string;
  subject: string;
  tagline: string;
  scaleNote: string;
  steps: readonly [string, string, string];
  strip: (n: number, from: number, to: number) => string;
  /** On the glue tab. */
  glue: string;
  /** By the mark where a bank card laid at zero has to end. */
  card: string;
  path: string;
}

type TapeLang = Extract<Lang, 'pt' | 'es'>;

const WORDS: Record<TapeLang, TapeWords> = {
  pt: {
    title: 'Fita métrica para imprimir e montar',
    subject: 'Fita métrica de 2 metros em 8 tiras, com marca para conferir a impressão',
    tagline: 'grátis, sem cadastro',
    scaleNote:
      'Imprima em TAMANHO REAL (100%), na horizontal: desmarque "Ajustar à página". Depois confira com um cartão.',
    steps: [
      '1. Confira. Encoste um cartão de banco, deitado, no começo da tira 1. A outra ponta tem que cair na marca "cartão". Se não cair, imprima de novo em 100%.',
      '2. Recorte as tiras pelas linhas, sem tirar a aba "cole aqui". Corte o lado esquerdo bem em cima do traço, porque é ali que cada tira começa.',
      '3. Cole na ordem. Encoste o começo da tira 2 no último traço da tira 1, por cima da aba "cole aqui", e siga até onde precisar.',
    ],
    strip: (n, from, to) => `Tira ${n}: de ${from} a ${to} cm`,
    glue: 'cole aqui',
    card: 'cartão',
    path: '/fita-metrica-para-imprimir',
  },
  es: {
    title: 'Cinta métrica para imprimir y armar',
    subject: 'Cinta métrica de 2 metros en 8 tiras, con una marca para comprobar la impresión',
    tagline: 'gratis, sin registro',
    scaleNote:
      'Imprime en TAMAÑO REAL (100%), en horizontal: desactiva "Ajustar a la página". Después comprueba con una tarjeta.',
    steps: [
      '1. Comprueba. Pon una tarjeta de banco acostada al comienzo de la tira 1. La otra punta debe caer en la marca "tarjeta". Si no cae ahí, imprime otra vez al 100%.',
      '2. Recorta las tiras por las líneas, sin quitar la pestaña "pega aquí". Corta el lado izquierdo justo sobre el trazo, porque ahí empieza cada tira.',
      '3. Pega en orden. Pon el comienzo de la tira 2 en el último trazo de la tira 1, encima de la pestaña "pega aquí", y sigue hasta donde necesites.',
    ],
    strip: (n, from, to) => `Tira ${n}: de ${from} a ${to} cm`,
    glue: 'pega aquí',
    card: 'tarjeta',
    path: '/es/cinta-metrica-para-imprimir',
  },
};

export function buildTape(siteDomain: string, lang: TapeLang): ArrayBuffer {
  const words = WORDS[lang];
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  doc.setProperties({ title: words.title, subject: words.subject, creator: siteDomain });
  // Asks viewers that honour it (Acrobat, many printers) to print at 100%.
  doc.viewerPreferences({ PrintScaling: 'None' });
  const { text, paragraph } = writer(doc);

  text(words.title, LEFT, 16, 16, { bold: true });
  text(`${siteDomain} · ${words.tagline}`, RIGHT, 16, 9, { color: MUTED, align: 'right' });
  doc.setFillColor(255, 244, 214);
  doc.setDrawColor(214, 170, 72);
  doc.setLineWidth(0.3);
  doc.roundedRect(LEFT, 20, RIGHT - LEFT, 8, 1.5, 1.5, 'FD');
  text(words.scaleNote, LEFT + 3, 25.2, 9, { bold: true });

  const gap = 6;
  const column = (RIGHT - LEFT - 2 * gap) / 3;
  words.steps.forEach((step, i) => {
    const end = paragraph(step, LEFT + i * (column + gap), 33, column, 8.6);
    // `end` is where another line would start.
    if (end - 3 > STRIPS_TOP - 1) throw new Error(`Step ${i + 1} runs into the strips`);
  });

  for (let n = 0; n < STRIPS; n++) {
    const top = STRIPS_TOP + n * STRIP_HEIGHT;
    const from = n * STRIP_CM;
    const last = LEFT + STRIP_CM * 10;

    for (let mm = 0; mm <= STRIP_CM * 10; mm++) {
      const x = LEFT + mm;
      const length = mm % 10 === 0 ? 6 : mm % 5 === 0 ? 4.4 : 2.8;
      doc.setDrawColor(...INK);
      doc.setLineWidth(mm % 10 === 0 ? 0.3 : 0.15);
      doc.line(x, top, x, top + length);
      // The number of the last mark is the next strip's first, which will cover the tab.
      if (mm % 10 === 0 && mm > 0) {
        const cm = from + mm / 10;
        const tens = cm % 10 === 0;
        text(String(cm), x - 0.8, top + 10.4, tens ? 12 : 10, {
          bold: true,
          color: tens ? ACCENT : INK,
          align: 'right',
        });
      }
    }
    text(words.strip(n + 1, from, from + STRIP_CM), LEFT + 2, top + 15, 7, { color: MUTED });
    text(siteDomain, last - 2, top + 15, 7, { color: MUTED, align: 'right' });

    // The glue tab: hatched, so nobody reads it as part of the scale.
    doc.setDrawColor(...MUTED);
    doc.setLineWidth(0.15);
    for (let y = top + 1.5; y < top + STRIP_HEIGHT - 1; y += 1.5)
      doc.line(last + 3.6, y, RIGHT - 0.8, y);
    // Dotted and grey below the last mark, because a solid line here looks like a place to cut.
    doc.setLineDashPattern([0.6, 0.9], 0);
    doc.line(last, top + 7, last, top + STRIP_HEIGHT);
    doc.setLineDashPattern([], 0);
    doc.setDrawColor(...INK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(...MUTED);
    doc.text(words.glue, last + 2.6, top + STRIP_HEIGHT - 2, { angle: 90 });

    // Cutting lines. The left one is the zero of the strip, so it is solid.
    doc.setLineWidth(0.3);
    doc.line(LEFT, top, LEFT, top + STRIP_HEIGHT);
    doc.line(RIGHT, top, RIGHT, top + STRIP_HEIGHT);
    doc.setLineWidth(0.2);
    doc.line(LEFT, top, RIGHT, top);
  }
  const bottom = STRIPS_TOP + STRIPS * STRIP_HEIGHT;
  doc.line(LEFT, bottom, RIGHT, bottom);

  // Where a bank card laid along the first strip has to end.
  const card = LEFT + CARD_LONG_MM;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.5);
  doc.line(card, STRIPS_TOP, card, STRIPS_TOP + STRIP_HEIGHT);
  text(words.card, card + 1.2, STRIPS_TOP + 15, 7.5, { bold: true, color: ACCENT });

  text(`${siteDomain}${words.path}`, LEFT, bottom + 5, 7, { color: MUTED });
  return doc.output('arraybuffer');
}
