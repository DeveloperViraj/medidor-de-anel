import { describe, expect, it } from 'vitest';
import {
  ALIEXPRESS_CHART,
  chinaFromCircumference,
  CHINA_TO_US,
  chinaText,
  circumferenceFromChina,
  diameterTableMm,
  readListing,
  sizeToOrder,
} from './listing';
import { circumferenceFromUs, sizeFromCircumference } from './sizes';

const kinds = (input: string) => readListing(input).map((reading) => reading.as);

describe('numbers on import listings', () => {
  it('matches the chart AliExpress shows, size by size', () => {
    for (const { size, circumferenceMm } of ALIEXPRESS_CHART)
      expect(Math.abs(circumferenceFromUs(size) - circumferenceMm), `US ${size}`).toBeLessThan(0.1);
  });

  it('turns a 7 into the standard aro 14', () => {
    const [first] = readListing('7');
    expect(first.as).toBe('us');
    const size = sizeFromCircumference(first.circumferenceMm);
    expect(size.aro.aro).toBe(14);
    expect(size.diameterMm).toBeCloseTo(17.32, 2);
  });

  it('gives every meaning the number can have', () => {
    expect(kinds('7')).toEqual(['us']);
    expect(kinds('9')).toEqual(['us', 'national']);
    expect(kinds('12')).toEqual(['us', 'national']);
    expect(kinds('14')).toEqual(['us', 'diameter', 'national']);
    expect(kinds('15')).toEqual(['diameter', 'national']);
    expect(kinds('18')).toEqual(['diameter', 'national']);
    expect(kinds('24')).toEqual(['diameter', 'national']);
    expect(kinds('28')).toEqual(['national']);
    expect(kinds('54')).toEqual(['circumference']);
  });

  it('lets a unit or a decimal settle it', () => {
    expect(kinds('US 14')).toEqual(['us']);
    expect(kinds('14mm')).toEqual(['diameter']);
    expect(kinds('14,5')).toEqual(['diameter']);
    expect(kinds('18mm')).toEqual(['diameter']);
    expect(kinds('18 mm')).toEqual(['diameter']);
    expect(kinds('17,3')).toEqual(['diameter']);
    expect(kinds('54 mm')).toEqual(['circumference']);
    expect(kinds('US 9')).toEqual(['us']);
    expect(kinds('us9')).toEqual(['us']);
    expect(kinds('9 US')).toEqual(['us']);
    expect(kinds('EUA 10')).toEqual(['us']);
    expect(kinds('#7')).toEqual(['us']);
    expect(kinds('aro 18')).toEqual(['national']);
  });

  it('reads the ways people copy a size', () => {
    for (const typed of ['T7', 'nº 7', 'tam 7', 'Tamanho: 7', 'talla 7', 'taglia 7', 'EE. UU. 7'])
      expect(kinds(typed), typed).toEqual(['us']);
    expect(readListing('5,4 cm')[0]).toEqual({ as: 'circumference', circumferenceMm: 54 });
    expect(kinds('1,73 cm')).toEqual(['diameter']);
    expect(kinds('17.3 mm.')).toEqual(['diameter']);
  });

  it('reads halves however they are written', () => {
    for (const typed of ['7.5', '7,5', '7½', '7 1/2'])
      expect(readListing(typed)[0]?.circumferenceMm, typed).toBeCloseTo(circumferenceFromUs(7.5));
  });

  it('reads a number that is still being typed', () => {
    expect(kinds('7,')).toEqual(['us']);
    expect(kinds('17.')).toEqual(['diameter', 'national']);
  });

  it('returns nothing for what is not a ring size', () => {
    for (const typed of [
      '',
      ' ',
      'abc',
      '0',
      '2',
      '40',
      '43',
      '80',
      '540',
      '-7',
      '7.3',
      'P',
      'N',
      '8-9',
      '6/7',
      '16cm',
      'aro 54',
      'mm',
      'us',
    ])
      expect(kinds(typed), typed).toEqual([]);
  });
});

describe('the Chinese scale', () => {
  it('stays within 0.7 mm around of the chart AliExpress shows', () => {
    for (const { china, circumferenceMm } of ALIEXPRESS_CHART)
      expect(Math.abs(circumferenceFromChina(china) - circumferenceMm), `${china}`).toBeLessThan(
        0.7,
      );
  });

  it('goes there and back', () => {
    for (const size of Object.keys(CHINA_TO_US).map(Number))
      expect(chinaFromCircumference(circumferenceFromChina(size))).toBe(size);
  });

  it('stops where the charts stop', () => {
    expect(circumferenceFromChina(6)).toBeNaN();
    expect(circumferenceFromChina(28)).toBeNaN();
    expect(chinaFromCircumference(circumferenceFromUs(3))).toBeNull();
    expect(chinaFromCircumference(circumferenceFromUs(14))).toBeNull();
  });

  it('says which end of the scale a ring is past', () => {
    expect([3, 7, 14].map((us) => chinaText(circumferenceFromUs(us)))).toEqual([
      '< 7',
      '≈ 14',
      '> 27',
    ]);
  });

  it('takes the place of the aro when asked', () => {
    const as = (input: string) => readListing(input, 'china').map((reading) => reading.as);
    expect(as('7')).toEqual(['us']);
    expect(as('14')).toEqual(['us', 'diameter', 'china']);
    expect(as('18')).toEqual(['diameter', 'china']);
    expect(as('18mm')).toEqual(['diameter']);
    expect(as('30')).toEqual([]);
  });

  it('is read when the number says so', () => {
    const as = (input: string) => readListing(input).map((reading) => reading.as);
    for (const typed of ['China 18', '18 China', 'CN 18', 'Chinese size 18'])
      expect(as(typed), typed).toEqual(['china']);
    expect(as('China 7')).toEqual(['china']);
    expect(as('China 6')).toEqual([]);
    expect(as('US size 7')).toEqual(['us']);
    for (const typed of ['Ring size 7', 'No. 7', 'US 7-1/2'])
      expect(as(typed), typed).toEqual(['us']);
    for (const typed of ['EU 54', 'FR 54', 'taille 54'])
      expect(as(typed), typed).toEqual(['circumference']);
    expect(as('EUA 7')).toEqual(['us']);
    expect(as('Japan 14')).toEqual(['china']);
    expect(as('China 9 US')).toEqual([]);
    expect(readListing('aro 18', 'china')).toEqual([]);
    expect(as('Ø 18 mm')).toEqual(['diameter']);
    for (const typed of ['+10', '010', '1e1', 'L'])
      expect(as(typed), typed).not.toContain('national');
    expect(as('54')).toEqual(['circumference']);
  });
});

it('knows a diameter-table aro is the smaller ring', () => {
  // Ivan Joias lists its aro 18 at 17.6 mm; the standard aro 18 is 18.5 mm.
  expect(diameterTableMm(58)).toBeCloseTo(17.47, 2);
});

describe('the size to order', () => {
  const order = (aro: number) => sizeToOrder(aro + 40);

  it('picks the whole size that does not pinch', () => {
    expect(order(12)?.whole).toBe(6);
    expect(order(13)?.whole).toBe(7);
    expect(order(14)?.whole).toBe(7);
    expect(order(15)?.whole).toBe(7);
    expect(order(16)?.whole).toBe(8);
    expect(order(17)?.whole).toBe(8);
    expect(order(18)?.whole).toBe(9);
  });

  it('never goes more than 0.64 mm tighter around than the ring', () => {
    for (let mm = 45; mm <= 72; mm += 0.1) {
      const found = sizeToOrder(mm);
      if (!found) continue;
      expect(found.extraMm, mm.toFixed(1)).toBeGreaterThan(-0.65);
      expect(found.extraMm, mm.toFixed(1)).toBeLessThan(1.93);
    }
  });

  it('offers the half size, and says when few listings have the ring', () => {
    expect(order(16)).toMatchObject({ whole: 8, half: 7.5, rare: false });
    expect(order(17)).toMatchObject({ whole: 8, half: 8 });
    expect(order(28)?.rare).toBe(true);
    expect(order(5)?.rare).toBe(true);
    expect(order(40)).toBeNull();
  });
});
