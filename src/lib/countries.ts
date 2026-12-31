/**
 * Ring numbering in Spanish-speaking countries, for the pages under /es.
 *
 * The same number is a very different ring from one country to the next: a Spanish 12 (52 mm round)
 * is about a Mexican 6. So the Spanish sizer asks where the ring will be bought before it names a
 * size. Read on local jewellers' own size guides, 1 January 2027:
 * - Spain: inner circumference in mm minus 40, whole numbers. Marina García (states the rule), Alexah
 *   Madrid and Joyería Luis Luna agree within 0.1 mm of diameter.
 * - Mexico: US numbers with halves. Infiniti Joyas and Hekate fit the US formula within about 0.1 mm;
 *   Joyeros App says Mexico numbers like the United States; Abba Joyas runs 0.2-0.4 mm larger.
 * - Colombia: US numbers with halves. Sophia Joyería, Casa Orus and Marquisse match the formula and
 *   each other to 0.1 mm, and say so.
 * - Chile: circumference minus 40 ("talla nacional"): Casa Marisio, Vannucci, Goia and Acron within
 *   0.1 mm. Amiswey numbers twice the US size; Rose Joyas and La Herencia use tables of their own.
 * - Argentina: circumference minus 40 is the commonest talle: MG Joyas, Genesis and Zafiro within
 *   0.1 mm. Arenas numbers twice the US size, Jewelers uses the diameter itself.
 * - Peru: two numberings side by side. The "talla nacional" is circumference minus 40 (Casa Banchero,
 *   JoyaPerú); Lion Luxury and Ssia publish US sizes only.
 */

import { COIN_EUR2_MM } from './calibration';
import {
  aroFromCircumference,
  circumferenceFromAro,
  circumferenceFromUs,
  diameterFromCircumference,
  isBetweenSizes,
  usFromCircumference,
} from './sizes';

export type Numbering = 'us' | 'spain';

/** Continuous size, the step shops sell, and the range they usually stock. */
const NUMBERINGS: Record<
  Numbering,
  { exact: (circumferenceMm: number) => number; step: number; min: number; max: number }
> = {
  us: { exact: usFromCircumference, step: 0.5, min: 3, max: 13 },
  spain: { exact: aroFromCircumference, step: 1, min: 5, max: 32 },
};

export interface LocalSize {
  /** Nearest size, as shops write it: "7", "7½", "14". */
  size: string;
  /** The sizes on either side, when the measurement is too close to halfway to call. */
  between: [string, string] | null;
  /** Outside what shops usually stock. */
  outOfRange: boolean;
}

/** "7½": halves as shops write them. */
const write = (size: number): string => {
  const whole = Math.floor(size);
  return size - whole === 0.5 ? `${whole === 0 ? '' : whole}½` : String(whole);
};

export function sizeIn(numbering: Numbering, circumferenceMm: number): LocalSize {
  const { exact, step, min, max } = NUMBERINGS[numbering];
  const size = exact(circumferenceMm);
  const position = size / step;
  const low = Math.floor(position);
  return {
    // No numbering here goes below zero; a ring that small has no size in it.
    size: Math.round(position) < 0 ? '—' : write(Math.round(position) * step),
    between:
      low >= 0 && isBetweenSizes(position - low)
        ? [write(low * step), write((low + 1) * step)]
        : null,
    outOfRange: size < min - step / 2 || size > max + step / 2,
  };
}

export type CountryId = 'mx' | 'es' | 'co' | 'ar' | 'cl' | 'pe' | 'us' | 'otro';

export interface Country {
  id: CountryId;
  name: string;
  /** "en México" */
  at: string;
  /** Argentina says "el talle"; everyone else "la talla". */
  word: 'Talla' | 'Talle';
  article: 'la' | 'el';
  numbering: Numbering;
  decimal: '.' | ',';
  /** The largest common round coin: the bigger the coin, the smaller the calibration error. */
  coin: { name: string; mm: number };
  /** Shown under the result: how sure the number is in that country. */
  note: string;
}

const TALLA = { word: 'Talla', article: 'la' } as const;

/**
 * Coin diameters: Banco de México, European Central Bank, Banco Central de la República Argentina,
 * Banco Central de Chile, Banco Central de Reserva del Perú, US Mint.
 */
export const COUNTRIES: readonly Country[] = [
  {
    id: 'mx',
    name: 'México',
    at: 'en México',
    ...TALLA,
    numbering: 'us',
    decimal: '.',
    coin: { name: 'una moneda de 10 pesos', mm: 28 },
    note: 'México usa la numeración de Estados Unidos. Algunas joyerías trabajan un poco más grande: compara el diámetro con la tabla de tu tienda.',
  },
  {
    id: 'es',
    name: 'España',
    at: 'en España',
    ...TALLA,
    numbering: 'spain',
    decimal: ',',
    coin: { name: 'una moneda de 2 euros', mm: COIN_EUR2_MM },
    note: 'En España la talla es el contorno interior en milímetros menos 40. Algunas marcas internacionales usan el número europeo, que es el contorno completo.',
  },
  {
    id: 'co',
    name: 'Colombia',
    at: 'en Colombia',
    ...TALLA,
    numbering: 'us',
    decimal: ',',
    coin: { name: 'una moneda de 1.000 pesos de dos colores', mm: 26.7 },
    note: 'La mayoría de las joyerías de Colombia usa la numeración de Estados Unidos.',
  },
  {
    id: 'ar',
    name: 'Argentina',
    at: 'en Argentina',
    word: 'Talle',
    article: 'el',
    numbering: 'spain',
    decimal: ',',
    coin: { name: 'una moneda de 10 pesos', mm: 24.5 },
    note: 'En Argentina no hay una tabla única. Este es el talle más común (contorno menos 40), pero algunas joyerías usan otro: pásales también el diámetro en milímetros.',
  },
  {
    id: 'cl',
    name: 'Chile',
    at: 'en Chile',
    ...TALLA,
    numbering: 'spain',
    decimal: ',',
    coin: { name: 'una moneda de 500 pesos', mm: 26 },
    note: 'Es la talla nacional que publica la mayoría de las joyerías de Chile (contorno menos 40). Algunas usan su propia tabla: compara también el diámetro.',
  },
  {
    id: 'pe',
    name: 'Perú',
    at: 'en Perú',
    ...TALLA,
    numbering: 'spain',
    decimal: '.',
    coin: { name: 'una moneda de 1 sol', mm: 25.5 },
    note: 'Es la talla nacional. Muchas joyerías de Perú usan la americana, que es la primera de la lista de arriba: pregunta cuál maneja tu tienda.',
  },
  {
    id: 'us',
    name: 'Estados Unidos',
    at: 'en Estados Unidos',
    ...TALLA,
    numbering: 'us',
    decimal: '.',
    coin: { name: 'una moneda de 25 centavos (quarter)', mm: 24.26 },
    note: 'Es la numeración de Estados Unidos y Canadá, con medios números.',
  },
  {
    id: 'otro',
    name: 'Otro país',
    at: 'en numeración americana',
    ...TALLA,
    numbering: 'us',
    decimal: '.',
    coin: { name: 'una moneda de 25 centavos de dólar (quarter)', mm: 24.26 },
    note: 'La numeración cambia de un país a otro, y a veces de una tienda a otra. Dale a la joyería el diámetro en milímetros: ese dato no cambia.',
  },
];

export const countryById = (id: string | null): Country | undefined =>
  COUNTRIES.find((country) => country.id === id);

/** The same ring in each numbering, in the order the result lists them. */
export const ABROAD: readonly { id: Numbering | 'iso' | 'uk'; label: string }[] = [
  { id: 'us', label: 'México, Colombia y EE. UU.' },
  { id: 'spain', label: 'España, Chile y Argentina' },
  { id: 'iso', label: 'Europa (ISO)' },
  { id: 'uk', label: 'Reino Unido' },
];

/** Time zones used by one country only, by the part of the name that settles it. */
const ZONES: readonly [RegExp, CountryId][] = [
  [
    /^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel)$/,
    'mx',
  ],
  [/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/, 'es'],
  [/^America\/Bogota$/, 'co'],
  [/^America\/(Argentina\/.+|Buenos_Aires|Cordoba|Rosario|Mendoza|Jujuy|Catamarca)$/, 'ar'],
  [/^(America\/(Santiago|Punta_Arenas|Coyhaique)|Pacific\/Easter)$/, 'cl'],
  [/^America\/Lima$/, 'pe'],
  [
    /^(America\/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Puerto_Rico|Indiana\/.+|Kentucky\/.+)|Pacific\/Honolulu)$/,
    'us',
  ],
];

/**
 * A first guess at the country, from what the browser already knows: the time zone, then the region
 * of a Spanish language setting. "otro" when neither says. The visitor can always change it.
 */
export function guessCountry(
  timeZone: string | undefined,
  languages: readonly string[] = [],
): Country {
  const zone = ZONES.find(([pattern]) => pattern.test(timeZone ?? ''));
  const region = languages
    .map((language) => /^es-([a-z]{2})$/i.exec(language)?.[1].toLowerCase() ?? null)
    .find((id) => id !== null && countryById(id));
  return countryById(zone?.[1] ?? region ?? 'otro')!;
}

/** One row of the size tables. */
export interface EquivalenceRow {
  us: string;
  spain: string;
  circumferenceMm: number;
  diameterMm: number;
}

const row = (circumferenceMm: number): EquivalenceRow => ({
  us: sizeIn('us', circumferenceMm).size,
  spain: sizeIn('spain', circumferenceMm).size,
  circumferenceMm,
  diameterMm: diameterFromCircumference(circumferenceMm),
});

/** US, Mexican and Colombian sizes in halves, with the nearest Spanish number. */
export function usRows(from = 3, to = 13): EquivalenceRow[] {
  const rows: EquivalenceRow[] = [];
  for (let size = from; size <= to; size += 0.5) rows.push(row(circumferenceFromUs(size)));
  return rows;
}

/** Spanish sizes, with the nearest US size. */
export function spainRows(from = 5, to = 30): EquivalenceRow[] {
  const rows: EquivalenceRow[] = [];
  for (let size = from; size <= to; size++) rows.push(row(circumferenceFromAro(size)));
  return rows;
}
