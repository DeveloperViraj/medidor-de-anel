import { describe, expect, it } from 'vitest';
import { PANDORA_TABLE, pandoraSize, readSize } from './italy';
import { aroTable, sizeFromCircumference, usFromCircumference } from './sizes';

describe('Italian sizes against published tables', () => {
  // Italian size, inner diameter in mm.
  it.each([
    ['Affide', 4, 14.0],
    ['Affide', 14, 17.2],
    ['Affide', 30, 22.3],
    ['Marco Gerbella', 10, 15.92],
    ['Marco Gerbella', 20, 19.11],
    ['Oro in Euro', 7, 14.97],
    ['Oro in Euro', 30, 22.29],
    ['Joy Gioielli', 8, 15.3],
    ['Joy Gioielli', 23, 20.1],
    ['Miluna', 14, 17.2],
    ['Miluna', 18, 18.5],
  ])('%s: %d is %d mm across', (_shop, size, diameter) => {
    const row = aroTable(4, 33).find((entry) => entry.aro === size)!;
    expect(Math.abs(row.diameterMm - diameter)).toBeLessThanOrEqual(0.1);
  });

  it.each(PANDORA_TABLE)('Pandora $size is its number minus 40 in Italy, and a US $us', (row) => {
    expect(sizeFromCircumference(row.size).aro.aro).toBe(row.size - 40);
    const us = Number(row.us.replace('½', '.5').replace('¾', '.75'));
    expect(Math.abs(usFromCircumference(row.size) - us)).toBeLessThanOrEqual(0.3);
  });
});

describe('readSize', () => {
  it('reads a number in the system chosen', () => {
    expect(readSize('aro', '14')).toEqual({ system: 'aro', circumferenceMm: 54 });
    expect(readSize('eu', '54')).toEqual({ system: 'eu', circumferenceMm: 54 });
    expect(readSize('aro', '14,5')).toEqual({ system: 'aro', circumferenceMm: 54.5 });
    expect(readSize('eu', '54,4')).toEqual({ system: 'eu', circumferenceMm: 54.4 });
  });

  it('recognises a European number typed as Italian, and the reverse', () => {
    expect(readSize('aro', '54')).toEqual({ system: 'eu', circumferenceMm: 54 });
    expect(readSize('eu', '14')).toEqual({ system: 'aro', circumferenceMm: 54 });
  });

  it.each(['aro', 'eu'] as const)('reads a diameter typed as %s', (system) => {
    const reading = readSize(system, '17,2');
    expect(reading.system).toBe('diameter');
    expect(reading.circumferenceMm).toBeCloseTo(54.04, 1);
  });

  it('never moves a US size, a letter or a diameter to another system', () => {
    expect(readSize('us', '7').system).toBe('us');
    expect(readSize('us', '54').circumferenceMm).toBeNaN();
    expect(readSize('diameter', '54').circumferenceMm).toBeNaN();
  });

  it.each(['', '  ', 'abc', '95', '-3', '-1', '0', '37', '40'])('rejects %j', (input) => {
    expect(readSize('aro', input).circumferenceMm).toBeNaN();
    expect(readSize('eu', input).circumferenceMm).toBeNaN();
  });

  it('reads every whole number the same way whichever of the two is selected', () => {
    for (let n = 1; n <= 82; n++) {
      const reading = readSize('aro', String(n));
      expect(readSize('eu', String(n)).circumferenceMm).toEqual(reading.circumferenceMm);
      if (n <= 36) expect(reading).toEqual({ system: 'aro', circumferenceMm: n + 40 });
      if (n >= 41) expect(reading).toEqual({ system: 'eu', circumferenceMm: n });
    }
  });
});

describe('pandoraSize', () => {
  it('gives an even Italian size its own number', () => {
    for (const { size } of PANDORA_TABLE) expect(pandoraSize(size)).toBe(String(size));
  });

  it('goes up from an odd size, because the table only has even ones', () => {
    expect(pandoraSize(53)).toBe('54');
    expect(pandoraSize(55)).toBe('56');
  });

  it('agrees with the rounded sizes beside it', () => {
    expect(pandoraSize(54.4)).toBe('54');
    expect(pandoraSize(54.5)).toBe('56');
  });

  it('says so past the ends of the table', () => {
    expect(pandoraSize(43)).toBe('44');
    expect(pandoraSize(42.4)).toBe('sotto la 44');
    expect(pandoraSize(65)).toBe('oltre la 64');
  });
});
