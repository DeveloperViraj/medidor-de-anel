import { describe, expect, it } from 'vitest';
import {
  ABROAD,
  COUNTRIES,
  countryById,
  guessCountry,
  sizeIn,
  spainRows,
  usRows,
} from './countries';
import { circumferenceFromDiameter } from './sizes';

const fromDiameter = (mm: number) => circumferenceFromDiameter(mm);

describe('sizes as local jewellers publish them', () => {
  // [diameter in mm, size] rows read on each shop's own guide.
  it.each([
    ['Marina García (ES)', 'spain', 16.6, '12'],
    ['Marina García (ES)', 'spain', 19.1, '20'],
    ['Luis Luna (ES)', 'spain', 22.25, '30'],
    ['Casa Marisio (CL)', 'spain', 21.6, '28'],
    ['Zafiro (AR)', 'spain', 17.8, '16'],
    ['Casa Banchero (PE)', 'spain', 14.3, '5'],
    ['Infiniti (MX)', 'us', 16.51, '6'],
    ['Infiniti (MX)', 'us', 19.84, '10'],
    ['Hekate (MX)', 'us', 17.3, '7'],
    ['Ssia (PE, US sizes)', 'us', 17.73, '7½'],
  ] as const)('%s: %s, %d mm is size %s', (_shop, numbering, diameter, size) => {
    expect(sizeIn(numbering, fromDiameter(diameter)).size).toBe(size);
  });

  it('shows why the country matters: one ring, two numbers', () => {
    expect(sizeIn('spain', 52).size).toBe('12');
    expect(sizeIn('us', 52).size).toBe('6');
  });
});

describe('sizeIn', () => {
  it('names both neighbours when the ring is halfway', () => {
    expect(sizeIn('spain', 54.5).between).toEqual(['14', '15']);
    // US 6.75 sits between 6½ and 7.
    expect(sizeIn('us', fromDiameter(11.6332 + 0.8128 * 6.75)).between).toEqual(['6½', '7']);
    expect(sizeIn('us', fromDiameter(11.6332 + 0.8128 * 7)).between).toBeNull();
    expect(sizeIn('spain', 54).between).toBeNull();
  });

  it('flags sizes shops rarely stock, and never prints a negative one', () => {
    expect(sizeIn('us', 40).outOfRange).toBe(true);
    expect(sizeIn('us', 54).outOfRange).toBe(false);
    expect(sizeIn('spain', 78).outOfRange).toBe(true);
    expect(sizeIn('spain', 38)).toEqual({ size: '—', between: null, outOfRange: true });
    for (let mm = 38; mm <= 82; mm += 0.1) {
      for (const numbering of ['us', 'spain'] as const) {
        expect(sizeIn(numbering, mm).size).toMatch(/^(—|½|\d{1,2}½?)$/);
      }
    }
  });
});

describe('countries', () => {
  it('have unique ids and coins that are real coins', () => {
    expect(new Set(COUNTRIES.map((c) => c.id)).size).toBe(COUNTRIES.length);
    for (const { coin } of COUNTRIES) {
      expect(coin.mm).toBeGreaterThan(20);
      expect(coin.mm).toBeLessThan(30);
    }
  });

  it('look up by id, and reject anything else', () => {
    expect(countryById('mx')?.name).toBe('México');
    expect(countryById('xx')).toBeUndefined();
    expect(countryById(null)).toBeUndefined();
  });

  it('list each numbering once in the result', () => {
    expect(ABROAD.map((entry) => entry.id)).toEqual(['us', 'spain', 'iso', 'uk']);
  });
});

describe('guessCountry', () => {
  it.each([
    ['America/Mexico_City', 'mx'],
    ['America/Tijuana', 'mx'],
    ['Europe/Madrid', 'es'],
    ['Atlantic/Canary', 'es'],
    ['America/Bogota', 'co'],
    ['America/Argentina/Buenos_Aires', 'ar'],
    ['America/Buenos_Aires', 'ar'],
    ['America/Santiago', 'cl'],
    ['America/Lima', 'pe'],
    ['America/Chicago', 'us'],
  ])('%s → %s', (zone, id) => {
    expect(guessCountry(zone, []).id).toBe(id);
  });

  it('trusts the time zone over the language, then the language, then says "otro"', () => {
    expect(guessCountry('America/Bogota', ['es-ES']).id).toBe('co');
    expect(guessCountry('America/Caracas', ['en', 'es-MX']).id).toBe('mx');
    expect(guessCountry('America/Caracas', ['es-VE', 'es']).id).toBe('otro');
    expect(guessCountry('America/Guayaquil', ['es-419']).id).toBe('otro');
    expect(guessCountry(undefined).id).toBe('otro');
  });
});

describe('tables', () => {
  it('run through the usual sizes with both numbers', () => {
    const us = usRows();
    expect(us).toHaveLength(21);
    expect(us[0].us).toBe('3');
    expect(us.at(-1)?.us).toBe('13');
    const seven = us.find((r) => r.us === '7');
    expect(seven?.spain).toBe('14');
    expect(seven?.diameterMm).toBeCloseTo(17.32, 2);
    expect(seven?.circumferenceMm).toBeCloseTo(54.42, 2);

    const spain = spainRows();
    expect(spain).toHaveLength(26);
    expect(spain.find((r) => r.spain === '12')).toMatchObject({ us: '6', circumferenceMm: 52 });
  });
});
