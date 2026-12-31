/**
 * The printable ring sizer: one A4 page, built at deploy time into a static PDF. The drawing is the
 * same in every language; a `Sheet` holds the words, the circles and the marks on the finger strip.
 *
 * Everything sits inside 12-198 mm across and 12-268 mm down, so the same file also prints
 * correctly on US Letter (215.9 × 279.4 mm). The page asks PDF viewers not to scale it
 * (PrintScaling: None), and carries a card outline and a 10 cm ruler so the person can check
 * that the printer kept it at 100% before trusting any circle.
 */

import { jsPDF } from 'jspdf';
import { CARD_LONG_MM, CARD_SHORT_MM } from './calibration';
import type { Lang } from '../i18n/lang';
import { spainRows, usRows } from './countries';
import { formatMm2, formatter } from './format';
import { aroTable, circumferenceFromAro } from './sizes';

const LEFT = 12;
const RIGHT = 198;
const INK: [number, number, number] = [36, 27, 48];
const MUTED: [number, number, number] = [96, 88, 110];
const ACCENT: [number, number, number] = [127, 31, 51];

/** The aros printed as circles. Below 8 and above 30 are rare enough for the table and the strip. */
export const PRINT_ARO_FROM = 8;
export const PRINT_ARO_TO = 30;

interface Mark {
  /** Distance from the start of the strip, in mm of finger. */
  mm: number;
  /** Written by the mark. A labelled mark is always a long one. */
  label?: string;
  /** Long, but without a number: whole sizes that sit too close together to label them all. */
  long?: boolean;
}

interface Sheet {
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
  circles: {
    title: string;
    intro: string;
    /** Small word above the number, e.g. "aro". */
    word: string;
    perRow: number;
    rowHeight: number;
    items: readonly { size: string; diameterMm: number; note: string }[];
  };
  strip: {
    title: string;
    intro: string;
    start: string;
    lengthMm: number;
    /** Marks along the top edge, and optionally a second numbering along the bottom. */
    top: { word: string; marks: readonly Mark[] };
    bottom?: { word: string; marks: readonly Mark[] };
    tip: string;
  };
  footer: string;
}

const brazilSheet = (siteDomain: string): Sheet => ({
  title: 'Medidor de anel para imprimir',
  subject: 'Círculos de aro 8 a 30, tira para o dedo e régua de conferência',
  tagline: 'grátis, sem cadastro',
  scaleNote:
    'Imprima em TAMANHO REAL (100%): desmarque "Ajustar à página". Depois confira com o cartão e a régua.',
  check: {
    title: '1. Confira a impressão',
    card: 'Cartão de banco',
    cardNote: 'deve cobrir exatamente este contorno',
    steps: [
      'Coloque um cartão de crédito ou débito em cima do contorno: ele deve cobrir a linha por inteiro, sem sobrar nem faltar.',
      'Meça a régua de baixo com uma régua de verdade: ela deve ter 10 cm.',
      'Se algo não bater, a impressora mudou o tamanho da folha. Imprima de novo em 100% antes de usar os círculos.',
    ],
  },
  circles: {
    title: '2. Com um anel que já serve',
    intro:
      'Apoie o anel sobre os círculos. O tamanho certo é o círculo cuja linha fica exatamente na borda de dentro do anel. Ficou entre dois? Escolha o maior.',
    word: 'aro',
    perRow: 7,
    // 26 mm fits the largest circle (aro 30, 22.3 mm) with its label above the next row.
    rowHeight: 26,
    items: aroTable(PRINT_ARO_FROM, PRINT_ARO_TO).map((row) => ({
      size: String(row.aro),
      diameterMm: row.diameterMm,
      note: `${formatMm2(row.diameterMm)} mm`,
    })),
  },
  strip: {
    title: '3. Pelo dedo',
    intro:
      'Recorte a tira pela linha tracejada. Enrole na base do dedo, com a escala para fora, e leia o aro no ponto onde o começo da tira encontra a escala.',
    start: 'começo',
    lengthMm: 112,
    top: {
      word: 'aro',
      marks: Array.from({ length: 31 }, (_, i) => i + 5).map((aro) => ({
        mm: circumferenceFromAro(aro),
        label: aro % 5 === 0 ? String(aro) : undefined,
      })),
    },
    tip: 'Papel não estica, por isso é melhor que barbante. Meça no fim do dia, com a mão em temperatura normal.',
  },
  footer: `Aro = volta do dedo em mm menos 40, a tabela da maioria das joalherias. Algumas lojas usam outra tabela: veja ${siteDomain}/por-que-o-aro-muda-de-loja-para-loja`,
});

const mm1 = formatter('.');

const spanishSheet = (siteDomain: string): Sheet => ({
  title: 'Medidor de anillos para imprimir',
  subject: 'Círculos de la talla 3 a la 13, tira para el dedo y regla de comprobación',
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
      'Si algo no coincide, la impresora cambió el tamaño de la hoja. Imprime otra vez al 100% antes de usar los círculos.',
    ],
  },
  circles: {
    title: '2. Con un anillo que te quede bien',
    intro:
      'Apoya el anillo sobre los círculos. Tu talla es el círculo cuya línea queda justo en el borde de dentro del anillo. El número grande es la talla de México, Colombia y Estados Unidos; debajo está la de España, Chile y Argentina (ES).',
    word: 'talla',
    perRow: 7,
    rowHeight: 27,
    items: usRows().map((row) => ({
      size: row.us,
      diameterMm: row.diameterMm,
      note: `${mm1(row.diameterMm)} mm · ES ${row.spain}`,
    })),
  },
  strip: {
    title: '3. Con el dedo',
    intro:
      'Recorta la tira por la línea punteada. Enróllala en la base del dedo, con los números hacia fuera, y lee la talla donde el comienzo de la tira se cruza con la escala. Arriba, las marcas largas son tallas enteras y las cortas, medias.',
    start: 'comienzo',
    lengthMm: 112,
    top: {
      word: 'México, Colombia, EE. UU.',
      marks: usRows().map((row) => ({
        mm: row.circumferenceMm,
        long: !row.us.endsWith('½'),
        // Whole sizes are 2.6 mm apart, too close for "10 11 12": the odd ones carry a number.
        label: Number(row.us) % 2 === 1 ? row.us : undefined,
      })),
    },
    bottom: {
      word: 'España, Chile, Argentina',
      marks: spainRows(5, 30).map((row) => ({
        mm: row.circumferenceMm,
        label: Number(row.spain) % 5 === 0 ? row.spain : undefined,
      })),
    },
    tip: 'El papel no se estira, por eso es mejor que el hilo. Mide al final del día, con la mano a temperatura normal. ¿Quedaste entre dos? Elige la más grande.',
  },
  footer: `La talla de España, Chile y Argentina es el contorno del dedo en mm menos 40. Algunas joyerías usan otra tabla: compara el diámetro. Más en ${siteDomain}/es`,
});

const italianSheet = (siteDomain: string): Sheet => ({
  title: 'Misuratore anelli da stampare',
  subject: 'Cerchi dalla misura 8 alla 30, striscia per il dito e righello di controllo',
  tagline: 'gratis, senza registrazione',
  scaleNote:
    'Stampa a DIMENSIONI REALI (100%): disattiva "Adatta alla pagina". Poi controlla con una carta di pagamento e un righello.',
  check: {
    title: '1. Controlla la stampa',
    card: 'Carta di pagamento',
    cardNote: 'deve coprire esattamente questo contorno',
    steps: [
      'Metti una carta di credito o di debito sopra il contorno: deve coprire tutta la linea, senza che avanzi o manchi nulla.',
      'Misura la scala qui sotto con un righello vero: deve essere lunga 10\u00a0cm.',
      'Se qualcosa non coincide, la stampante ha ridotto o ingrandito il disegno. Stampa di nuovo al 100% prima di usare i cerchi.',
    ],
  },
  circles: {
    title: '2. Con un anello che ti sta bene',
    intro:
      "Appoggia l'anello sui cerchi. La tua misura è il cerchio la cui linea coincide con il bordo interno dell'anello. Sei tra due? Scegli il più grande. Sotto ogni cerchio trovi il diametro e il numero europeo (EU), usato anche da Pandora.",
    word: 'misura',
    perRow: 7,
    rowHeight: 26,
    items: aroTable(PRINT_ARO_FROM, PRINT_ARO_TO).map((row) => ({
      size: String(row.aro),
      diameterMm: row.diameterMm,
      note: `${formatMm2(row.diameterMm)} mm · EU ${row.iso}`,
    })),
  },
  strip: {
    title: '3. Dal dito',
    intro:
      "Ritaglia la striscia lungo la linea tratteggiata. Avvolgila alla base del dito, con i numeri verso l'esterno, e leggi la misura nel punto in cui l'inizio della striscia incontra la scala.",
    start: 'inizio',
    lengthMm: 112,
    top: {
      word: 'misura',
      marks: Array.from({ length: 31 }, (_, i) => i + 5).map((size) => ({
        mm: circumferenceFromAro(size),
        label: size % 5 === 0 ? String(size) : undefined,
      })),
    },
    tip: 'La carta non si allunga, per questo è meglio dello spago. Misura a fine giornata, con le mani a temperatura normale.',
  },
  footer: `Misura italiana = circonferenza interna in mm meno 40. Prima di comprare, confronta il diametro con la tabella della gioielleria. Altro su ${siteDomain}/it`,
});

const SHEETS: Record<Lang, (siteDomain: string) => Sheet> = {
  pt: brazilSheet,
  es: spanishSheet,
  it: italianSheet,
};

/** The sheet in one language, as PDF bytes. */
export const buildPrintableSizer = (siteDomain: string, lang: Lang = 'pt'): ArrayBuffer =>
  drawSheet(SHEETS[lang](siteDomain), siteDomain);

function drawSheet(sheet: Sheet, siteDomain: string): ArrayBuffer {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  doc.setProperties({
    title: sheet.title,
    subject: sheet.subject,
    creator: siteDomain,
  });
  // Asks viewers that honour it (Acrobat, many printers) to print at 100%.
  doc.viewerPreferences({ PrintScaling: 'None' });

  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    opts: {
      bold?: boolean;
      color?: [number, number, number];
      align?: 'left' | 'center' | 'right';
    } = {},
  ) => {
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

  // ---- Header -------------------------------------------------------------------------------
  text(sheet.title, LEFT, 17, 17, { bold: true });
  text(`${siteDomain} · ${sheet.tagline}`, RIGHT, 17, 9, { color: MUTED, align: 'right' });
  doc.setFillColor(255, 244, 214);
  doc.setDrawColor(214, 170, 72);
  doc.setLineWidth(0.3);
  doc.roundedRect(LEFT, 21, RIGHT - LEFT, 9, 1.5, 1.5, 'FD');
  text(sheet.scaleNote, LEFT + 3, 26.8, 8.6, { bold: true });

  // ---- 1. Check the print -------------------------------------------------------------------
  text(sheet.check.title, LEFT, 37, 11, { bold: true, color: ACCENT });
  const cardTop = 40;
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.3);
  doc.roundedRect(LEFT, cardTop, CARD_LONG_MM, CARD_SHORT_MM, 3, 3, 'S');
  text(sheet.check.card, LEFT + CARD_LONG_MM / 2, cardTop + 24, 10, {
    bold: true,
    align: 'center',
  });
  text(sheet.check.cardNote, LEFT + CARD_LONG_MM / 2, cardTop + 30, 8, {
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
  for (const step of sheet.check.steps) y = paragraph(step, noteX, y + 2, noteWidth, 9);

  // ---- 2. Ring circles ----------------------------------------------------------------------
  const circlesTitleY = rulerY + 11;
  text(sheet.circles.title, LEFT, circlesTitleY, 11, { bold: true, color: ACCENT });
  const circlesIntroEnd = paragraph(
    sheet.circles.intro,
    LEFT,
    circlesTitleY + 5,
    RIGHT - LEFT,
    8.6,
  );

  const { items, perRow, rowHeight } = sheet.circles;
  const cell = (RIGHT - LEFT) / perRow;
  const firstRowCentre = circlesIntroEnd + 12;
  doc.setDrawColor(...INK);
  items.forEach((item, i) => {
    const cx = LEFT + cell * (i % perRow) + cell / 2;
    const cy = firstRowCentre + rowHeight * Math.floor(i / perRow);
    const r = item.diameterMm / 2;
    doc.setLineWidth(0.2);
    doc.circle(cx, cy, r, 'S');
    text(item.size, cx, cy + 1.6, 11, { bold: true, align: 'center' });
    text(sheet.circles.word, cx, cy - 3.2, 6, { color: MUTED, align: 'center' });
    text(item.note, cx, cy + r + 3.2, 6.2, {
      color: MUTED,
      align: 'center',
    });
  });
  const circlesBottom = firstRowCentre + rowHeight * (Math.ceil(items.length / perRow) - 1) + 15;

  // ---- 3. Finger strip ----------------------------------------------------------------------
  const stripTitleY = circlesBottom + 5;
  text(sheet.strip.title, LEFT, stripTitleY, 11, { bold: true, color: ACCENT });
  const stripIntroEnd = paragraph(sheet.strip.intro, LEFT, stripTitleY + 5, RIGHT - LEFT, 8.6);
  const stripTop = stripIntroEnd + 1;
  const stripLength = sheet.strip.lengthMm;
  // Two numberings need a taller strip, so their digits do not meet in the middle.
  const stripHeight = sheet.strip.bottom ? 14 : 11;
  doc.setLineWidth(0.25);
  doc.setLineDashPattern([1.2, 1], 0);
  doc.rect(LEFT, stripTop, stripLength, stripHeight, 'S');
  doc.setLineDashPattern([], 0);
  text(sheet.strip.start, LEFT + 1.5, stripTop + stripHeight / 2 + 1.5, 6.5, { color: MUTED });
  /** Marks from one edge towards the middle: `direction` is 1 from the top, -1 from the bottom. */
  const scale = (marks: readonly Mark[], word: string, edge: number, direction: 1 | -1) => {
    // Digits hang below the marks of the top edge and stand above those of the bottom edge.
    const baseline = direction === 1 ? edge + (sheet.strip.bottom ? 6.4 : 8) : edge - 4.4;
    let last = 0;
    for (const mark of marks) {
      const x = LEFT + mark.mm;
      const major = mark.long || mark.label !== undefined;
      doc.setLineWidth(major ? 0.3 : 0.18);
      doc.line(x, edge, x, edge + direction * (major ? (sheet.strip.bottom ? 3.4 : 4) : 2.4));
      if (mark.label) text(mark.label, x, baseline, 7.5, { bold: true, align: 'center' });
      last = x;
    }
    text(word, last + 3, baseline, 6.5, { color: MUTED });
  };
  scale(sheet.strip.top.marks, sheet.strip.top.word, stripTop, 1);
  if (sheet.strip.bottom) {
    scale(sheet.strip.bottom.marks, sheet.strip.bottom.word, stripTop + stripHeight, -1);
  }
  paragraph(
    sheet.strip.tip,
    LEFT + stripLength + 6,
    stripTop + 3,
    RIGHT - (LEFT + stripLength + 6),
    7.5,
  );

  // ---- Footer -------------------------------------------------------------------------------
  text(sheet.footer, LEFT, 267, 6.6, { color: MUTED });

  return doc.output('arraybuffer');
}
