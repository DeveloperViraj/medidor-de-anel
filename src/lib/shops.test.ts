import { describe, expect, it } from 'vitest';
import {
  rowDiameterMm,
  shopById,
  shopFromQuery,
  shopNumber,
  SHOPS,
  sizeInShop,
  type ShopId,
} from './shops';
import { circumferenceFromAro, circumferenceFromDiameter, sizeFromCircumference } from './sizes';

const shop = (id: ShopId) => shopById(id)!;
/** "16", "18|20" or "fora", so the tables below read at a glance. */
function ask(id: ShopId, circumferenceMm: number): string {
  const answer = sizeInShop(circumferenceMm, shop(id).rows);
  if (answer.kind === 'outside') return 'fora';
  if (answer.kind === 'between') return `${answer.low.aro}|${answer.high.aro}`;
  return String(answer.row.aro);
}
const across = circumferenceFromDiameter;

describe('shop tables', () => {
  it('lists shops in alphabetical order, each once', () => {
    const names = SHOPS.map((s) => s.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    expect(new Set(SHOPS.map((s) => s.id)).size).toBe(SHOPS.length);
  });

  it.each(SHOPS.map((s) => [s.name, s] as const))('%s grows with the number', (_, s) => {
    for (let i = 1; i < s.rows.length; i++) {
      expect(s.rows[i].aro).toBeGreaterThan(s.rows[i - 1].aro);
      const step = s.rows[i].circumferenceMm - s.rows[i - 1].circumferenceMm;
      // One aro is about 1 mm of circumference on every table, so a typo in a row stands out.
      expect(step / (s.rows[i].aro - s.rows[i - 1].aro)).toBeGreaterThan(0.85);
      expect(step / (s.rows[i].aro - s.rows[i - 1].aro)).toBeLessThan(1.3);
    }
  });

  // Rows copied from each shop's page: the first, one in the middle and the last.
  it.each<[ShopId, number, number]>([
    ['ivan-joias', 11, 15.2],
    ['ivan-joias', 16, 16.9],
    ['ivan-joias', 25, 19.9],
    ['ivan-joias', 35, 23.3],
    ['rommanel', 2, 12.25],
    ['rommanel', 16, 16.96],
    ['rommanel', 22, 19],
    ['rommanel', 34, 23.15],
  ])('%s: aro %s is %s mm across', (id, aro, diameter) => {
    const row = shop(id).rows.find((r) => r.aro === aro)!;
    expect(rowDiameterMm(row)).toBeCloseTo(diameter, 6);
  });

  // Pandora prints its own diameters beside "Aro BR"; they must agree with aro + 40.
  it.each([
    [4, 14.0],
    [10, 16.0],
    [16, 17.8],
    [18, 18.5],
    [22, 19.8],
    [24, 20.4],
  ])('Pandora: aro %s is %s mm across', (aro, diameter) => {
    const row = shop('pandora').rows.find((r) => r.aro === aro)!;
    expect(Math.abs(rowDiameterMm(row) - diameter)).toBeLessThanOrEqual(0.1);
  });
});

describe('sizeInShop', () => {
  // 56 mm around is 17,83 mm across. Rommanel: 18 = 17,65 and 20 = 18,35, so 0,18 of 0,70 past 18.
  // Ivan Joias: 18 = 17,6 and 19 = 18,0, so 0,23 of 0,4, too close to call.
  it.each<[ShopId, string]>([
    ['aliancas-imperiais', '16'],
    ['monte-carlo', '16'],
    ['pandora', '16'],
    ['vivara', '16'],
    ['rommanel', '18'],
    ['ivan-joias', '18|19'],
  ])('an aro 16 ring in %s is %s', (id, expected) => {
    expect(ask(id, 56)).toBe(expected);
  });

  it.each<[ShopId, number, string]>([
    ['rommanel', 16.96, '16'],
    ['rommanel', 17.3, '16|18'],
    ['rommanel', 18.35, '20'],
    ['ivan-joias', 18.0, '19'],
    ['ivan-joias', 19.0, '22'],
  ])('%s: a ring %s mm across is %s', (id, diameter, expected) => {
    expect(ask(id, across(diameter))).toBe(expected);
  });

  it('says between when Pandora skips the size', () => {
    expect(ask('pandora', circumferenceFromAro(21))).toBe('20|22');
  });

  it('gives each shop back its own sizes', () => {
    for (const s of SHOPS) {
      for (const row of s.rows) expect(ask(s.id, row.circumferenceMm)).toBe(String(row.aro));
    }
  });

  it('agrees with the main result in shops on the standard table', () => {
    for (const id of ['aliancas-imperiais', 'monte-carlo', 'vivara'] as const) {
      for (let tenths = 510; tenths <= 700; tenths++) {
        const { aro } = sizeFromCircumference(tenths / 10);
        expect(ask(id, tenths / 10)).toBe(aro.between ? aro.between.join('|') : String(aro.aro));
      }
    }
  });

  it('keeps the edge size only for rings that nearly fit it', () => {
    expect(ask('monte-carlo', 70.2)).toBe('30');
    expect(ask('monte-carlo', 70.4)).toBe('fora');
    expect(ask('monte-carlo', 49.8)).toBe('10');
    expect(ask('monte-carlo', 49.6)).toBe('fora');
    expect(ask('monte-carlo', 45)).toBe('fora');
  });

  it('says when the nearest size is noticeably tighter, and what comes next', () => {
    // 56 mm in Rommanel: 18 is 17,65 × π = 55,45 mm, 0,55 mm smaller around; the next is 20.
    const rommanel = sizeInShop(56, shop('rommanel').rows);
    expect(rommanel).toMatchObject({
      kind: 'fit',
      tight: true,
      row: { aro: 18 },
      next: { aro: 20 },
    });
    // 57,5 mm: 20 is 18,35 × π = 57,65 mm, a touch larger, so there is nothing to warn about.
    expect(sizeInShop(57.5, shop('rommanel').rows)).toMatchObject({ kind: 'fit', tight: false });
    // Pandora has no 23: a 62,5 mm ring gets the 22, half a millimetre smaller.
    expect(sizeInShop(62.5, shop('pandora').rows)).toMatchObject({
      tight: true,
      next: { aro: 24 },
    });
    // The largest size has nothing above it.
    const largest = sizeInShop(across(23.15) + 0.5, shop('rommanel').rows);
    expect(largest).toMatchObject({ kind: 'fit', tight: true, row: { aro: 34 } });
    expect(largest.kind === 'fit' && largest.next).toBeUndefined();
  });

  it('never calls a size tight in shops that list every number', () => {
    for (const id of ['aliancas-imperiais', 'ivan-joias', 'monte-carlo', 'vivara'] as const) {
      for (let tenths = 450; tenths <= 760; tenths++) {
        const answer = sizeInShop(tenths / 10, shop(id).rows);
        if (answer.kind === 'fit') expect(answer.tight).toBe(false);
      }
    }
  });

  it('adds the European number only where the shop uses it', () => {
    const row = { aro: 16, circumferenceMm: 56 };
    expect(shopNumber(shop('pandora'), row)).toBe('16 (56)');
    expect(shopNumber(shop('vivara'), row)).toBe('16');
  });
});

describe('shopFromQuery', () => {
  it.each<[string, ShopId | undefined]>([
    ['?loja=rommanel', 'rommanel'],
    ['?loja=Rommanel', 'rommanel'],
    ['?loja=%20vivara%20', 'vivara'],
    ['?c=56.0&loja=monte-carlo', 'monte-carlo'],
    ['?loja=aliancas-imperiais', 'aliancas-imperiais'],
    ['?loja=outra', undefined],
    ['?loja=boticario', undefined],
    ['?loja=', undefined],
    ['?c=56.0', undefined],
    ['', undefined],
  ])('%s gives %s', (search, expected) => {
    expect(shopFromQuery(search)).toBe(expected);
  });
});
