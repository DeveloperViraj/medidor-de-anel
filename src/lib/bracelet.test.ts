import { describe, expect, it } from 'vitest';
import { bangleDiameterMm, braceletCm, PANDORA_RIGID, pandoraRigid, readMeasure } from './bracelet';

describe('bracelet sizes', () => {
  it('reads centimetres and millimetres, with a comma or a point', () => {
    expect(readMeasure('wrist', '16,5')).toBe(16.5);
    expect(readMeasure('wrist', '16.5 cm')).toBe(16.5);
    expect(readMeasure('wrist', '165')).toBe(16.5);
    expect(readMeasure('wrist', '165 mm')).toBe(16.5);
  });

  it('reads a number that is still being typed', () => {
    expect(readMeasure('wrist', '16,')).toBe(16);
    expect(readMeasure('wrist', '16.')).toBe(16);
    expect(readMeasure('wrist', ',')).toBeNaN();
    expect(readMeasure('wrist', '16,,5')).toBeNaN();
  });

  it('refuses what cannot be a wrist or a hand', () => {
    for (const typed of ['', 'abc', '0', '5', '9,9', '27', '1650', '-16', '16 mm'])
      expect(readMeasure('wrist', typed), typed).toBeNaN();
    expect(readMeasure('hand', '12')).toBeNaN();
    expect(readMeasure('hand', '19')).toBe(19);
  });

  it('adds the slack to the wrist', () => {
    expect(braceletCm(16, 'snug')).toBe(17);
    expect(braceletCm(16, 'comfortable')).toBe(18);
    expect(braceletCm(16, 'loose')).toBe(19);
  });

  it('turns the hand into the inner diameter of a closed bangle', () => {
    expect(bangleDiameterMm(19)).toBeCloseTo(60.48, 2);
  });

  it('follows the Pandora table, and takes the larger size in between', () => {
    for (const { from, to, size } of PANDORA_RIGID) {
      expect(pandoraRigid(from)).toBe(size);
      expect(pandoraRigid(to)).toBe(size);
    }
    expect(pandoraRigid(14.5)).toBe(17);
    expect(pandoraRigid(12.9)).toBeNull();
    expect(pandoraRigid(20.1)).toBeNull();
  });
});
