/**
 * The printable nail sizer, in Spanish: two plates to cut out that measure how far a nail sticks out
 * past the finger, bars for its width, and a card to write the ten nails down.
 */

import { formatter } from './format';
import { barWidths, NAIL_LENGTHS } from './nails';
import { ACCENT, INK, LEFT, MUTED, RIGHT, startPage, type Page } from './pdf-page';

const mm1 = formatter('.');

/** How far up the plates read, in mm from the fingertip. */
export const PLATE_MM = 30;

interface Plate {
  label: string;
  width: number;
  /** The notch the fingertip sits in: how wide it is, and how deep. */
  notch: { width: number; depth: number };
}

const PLATES: readonly Plate[] = [
  { label: 'Pulgar', width: 32, notch: { width: 20, depth: 4.5 } },
  { label: 'Los demás dedos', width: 32, notch: { width: 15, depth: 4 } },
];

/** Draws one plate with its zero, the deepest point of the notch, at `zeroY`. */
function drawPlate({ doc, text }: Page, plate: Plate, x: number, zeroY: number) {
  const top = zeroY - PLATE_MM - 6;
  const foot = zeroY + plate.notch.depth;
  const centre = x + plate.width / 2;
  const half = plate.notch.width / 2;
  const right = x + plate.width;

  text(plate.label, centre, top + 4, 8, { bold: true, align: 'center' });

  const gridLeft = x + 6.5;
  const gridRight = right - 6.5;
  for (let mm = 1; mm <= PLATE_MM; mm++) {
    const y = zeroY - mm;
    const major = mm % 5 === 0;
    doc.setDrawColor(...(major ? INK : MUTED));
    doc.setLineWidth(major ? 0.25 : 0.1);
    doc.line(gridLeft, y, gridRight, y);
    if (major) text(String(mm), x + 5.6, y + 0.9, 6.5, { align: 'right' });
  }
  for (const { number, mm } of NAIL_LENGTHS) {
    const y = zeroY - mm;
    doc.setDrawColor(...ACCENT);
    doc.setLineWidth(0.5);
    doc.line(gridLeft, y, gridRight, y);
    text(String(number), right - 3.6, y + 1.3, 9.5, { bold: true, color: ACCENT, align: 'center' });
  }
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.1);
  doc.line(centre, zeroY, centre, zeroY - PLATE_MM);

  // The cutting line: down both sides, along the feet, and around the notch.
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.25);
  doc.setLineDashPattern([1.2, 1], 0);
  doc.line(x, top, right, top);
  doc.line(x, top, x, foot);
  doc.line(right, top, right, foot);
  doc.line(x, foot, centre - half, foot);
  doc.line(centre + half, foot, right, foot);
  doc.setLineDashPattern([], 0);
  // The notch is the arc of a circle, as short straight steps.
  const { depth } = plate.notch;
  const radius = (half * half + depth * depth) / (2 * depth);
  const sweep = Math.asin(half / radius);
  const steps = 24;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = -sweep + (2 * sweep * i) / steps;
    return [centre + radius * Math.sin(angle), zeroY + radius * (1 - Math.cos(angle))] as const;
  });
  points.slice(1).forEach(([px, py], i) => {
    const [fromX, fromY] = points[i] as readonly [number, number];
    doc.line(fromX, fromY, px, py);
  });
}

export function buildNailSheet(siteDomain: string): ArrayBuffer {
  const page = startPage(
    {
      title: 'Medidor de uñas para imprimir',
      subject: 'Plantillas para el largo de las uñas, barras para el ancho y hoja de medidas',
      tagline: 'gratis, sin registro',
      scaleNote:
        'Imprime en TAMAÑO REAL (100%): desactiva "Ajustar a la página". Después comprueba con la tarjeta y la regla.',
      check: {
        title: '1. Comprueba la impresión',
        card: 'Tarjeta de banco',
        cardNote: 'debe cubrir exactamente este contorno',
        steps: [
          'Pon una tarjeta de crédito o débito encima del contorno: debe cubrir la línea por completo, sin que sobre ni falte.',
          'Mide la regla de abajo con una regla de verdad: debe tener 10\u00a0cm.',
          'Si algo no coincide, la impresora cambió el tamaño de la hoja. Imprime otra vez al 100% antes de medir.',
        ],
      },
    },
    siteDomain,
  );
  const { doc, text, paragraph, rulerY } = page;

  // ---- 2. Length ------------------------------------------------------------------------------
  const lengthTitleY = rulerY + 11;
  text('2. El largo: recorta una plantilla', LEFT, lengthTitleY, 11, { bold: true, color: ACCENT });
  const zeroY = lengthTitleY + 3 + 6 + PLATE_MM;
  let x = LEFT;
  for (const plate of PLATES) {
    drawPlate(page, plate, x, zeroY);
    x += plate.width + 5;
  }
  const noteX = x + 1;
  const noteWidth = RIGHT - noteX;
  let y = lengthTitleY + 5.5;
  for (const step of [
    'Recorta por la línea, también la curva de abajo. En cartulina dura más.',
    'Mete la plantilla por debajo de la uña, con la curva hacia el dedo, hasta que toque la piel sin apretar.',
    'Lee en qué línea termina la punta. A la izquierda están los milímetros; a la derecha, en rojo, el número de largo que se usa en muchos salones.',
  ]) {
    y = paragraph(step, noteX, y, noteWidth, 8.6) + 1;
  }
  // The same numbers as a small table, for reading without the plate.
  const cell = noteWidth / NAIL_LENGTHS.length;
  const tableTop = zeroY - 10.5;
  // `y` is where another step would start, one line below the last words.
  if (y - 3.5 > tableTop) throw new Error('The steps of part 2 run into the table of lengths');
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.15);
  NAIL_LENGTHS.forEach(({ number, mm }, i) => {
    const left = noteX + cell * i;
    doc.rect(left, tableTop, cell, 10.5, 'S');
    text(`#${number}`, left + cell / 2, tableTop + 4.4, 9, {
      bold: true,
      color: ACCENT,
      align: 'center',
    });
    text(`${mm1(mm / 10)} cm`, left + cell / 2, tableTop + 8.6, 7.5, { align: 'center' });
  });
  text('Es una guía: cada salón y cada marca la cambia un poco.', noteX, zeroY + 3.6, 7.5, {
    color: MUTED,
  });

  // ---- 3. Width -------------------------------------------------------------------------------
  const widthTitleY = zeroY + 12;
  text('3. El ancho: para uñas press on y tips', LEFT, widthTitleY, 11, {
    bold: true,
    color: ACCENT,
  });
  const barsTop =
    paragraph(
      'Apoya el dedo sobre una barra, de modo que asome por delante de la uña, y mira desde arriba. La correcta es tan ancha como tu uña en su parte más ancha. El número está en milímetros.',
      LEFT,
      widthTitleY + 5,
      RIGHT - LEFT,
      8.6,
    ) - 1;
  const perRow = 10;
  const column = (RIGHT - LEFT) / perRow;
  const barHeight = 14;
  const rowHeight = barHeight + 6.5;
  const widths = barWidths();
  widths.forEach((mm, i) => {
    const cx = LEFT + column * (i % perRow) + column / 2;
    const top = barsTop + rowHeight * Math.floor(i / perRow);
    doc.setFillColor(...ACCENT);
    doc.rect(cx - mm / 2, top, mm, barHeight, 'F');
    text(mm1(mm), cx, top + barHeight + 3.6, 8, { bold: true, align: 'center' });
  });
  const barsBottom = barsTop + rowHeight * Math.ceil(widths.length / perRow);

  // ---- 4. The card to fill in -----------------------------------------------------------------
  const cardTitleY = barsBottom + 4.5;
  text('4. Anota tus medidas (mm)', LEFT, cardTitleY, 11, { bold: true, color: ACCENT });
  const fingers = ['Pulgar', 'Índice', 'Medio', 'Anular', 'Meñique'];
  const labelWidth = 40;
  const box = (RIGHT - LEFT - labelWidth) / fingers.length;
  const boxHeight = 6.5;
  const gridTop = cardTitleY + 4;
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.2);
  fingers.forEach((finger, i) =>
    text(finger, LEFT + labelWidth + box * (i + 0.5), gridTop + 1.4, 8, {
      bold: true,
      align: 'center',
    }),
  );
  [
    'Mano derecha: ancho',
    'Mano derecha: largo',
    'Mano izquierda: ancho',
    'Mano izquierda: largo',
  ].forEach((label, row) => {
    const top = gridTop + 3 + row * boxHeight;
    text(label, LEFT, top + 4.3, 8.5, { bold: true });
    fingers.forEach((_, i) => doc.rect(LEFT + labelWidth + box * i, top, box, boxHeight, 'S'));
  });

  text(
    `Descarga esta hoja gratis en ${siteDomain}/es/medidor-de-unas-para-imprimir`,
    LEFT,
    267,
    6.6,
    {
      color: MUTED,
    },
  );
  return doc.output('arraybuffer');
}
