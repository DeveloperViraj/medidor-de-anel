/** The result panel's words where one layout fits: the local size, then the same ring elsewhere. */

export type PlainResultLang = 'en' | 'fr';

/** What a cell under "elsewhere" can show; intl-result.ts fills it in. */
export type ResultCell = 'us' | 'uk' | 'eu' | 'it' | 'china' | 'inches';

interface ResultText {
  eyebrow: string;
  /** Before the number: "US 7", "Taille 54". */
  word: string;
  diameter: string;
  circumference: string;
  elsewhere: string;
  cells: readonly (readonly [ResultCell, string])[];
  tips: readonly string[];
}

export const RESULT_TEXT: Record<PlainResultLang, ResultText> = {
  en: {
    eyebrow: 'Your ring size',
    word: 'US',
    diameter: 'Inside diameter',
    circumference: 'Circumference',
    elsewhere: 'The same ring elsewhere',
    cells: [
      ['uk', 'UK and Australia'],
      ['eu', 'Europe (EU)'],
      ['china', 'China and Japan'],
      ['inches', 'Diameter in inches'],
    ],
    tips: [
      'Between two sizes? Take the bigger one. A ring is usually easier to make smaller than larger.',
      'Wide bands (6 mm or more) fit tighter: consider half a size up.',
      'Measure at the end of the day, with your hands at a normal temperature. Fingers are thinner in the morning and in the cold.',
    ],
  },
  fr: {
    eyebrow: 'Votre taille en France',
    word: 'Taille',
    diameter: 'Diamètre intérieur',
    circumference: 'Circonférence',
    elsewhere: 'La même bague ailleurs',
    cells: [
      ['us', 'États-Unis'],
      ['uk', 'Royaume-Uni'],
      ['it', 'Italie et Espagne'],
      ['china', 'Chine et Japon'],
    ],
    tips: [
      "Entre deux tailles\u00a0? Prenez la plus grande\u00a0: une bague se resserre en général plus facilement qu'elle ne s'agrandit.",
      'Un anneau large (6 mm ou plus) serre davantage\u00a0: envisagez une taille de plus.',
      'Mesurez en fin de journée, les mains à température normale. Le matin et par temps froid, le doigt est plus fin.',
    ],
  },
};
