import { describe, expect, it } from 'vitest';
import { applyStress, evalRoll, isPanic, pick } from '../src/core/rules';

describe('evalRoll', () => {
  it('réussit si le jet est strictement inférieur à la cible', () => {
    expect(evalRoll(34, 35).ok).toBe(true);
    expect(evalRoll(35, 35).ok).toBe(false);
  });
  it('les doubles sont critiques', () => {
    expect(evalRoll(22, 40)).toMatchObject({ ok: true, crit: true, rank: 3 });
    expect(evalRoll(77, 40)).toMatchObject({ ok: false, crit: true, rank: 0 });
    expect(evalRoll(0, 40).crit).toBe(true);
    expect(evalRoll(23, 40).crit).toBe(false);
  });
});

describe('pick', () => {
  const ok = evalRoll(10, 40), ko = evalRoll(60, 40);
  it("l'avantage garde le meilleur, le désavantage le pire", () => {
    expect(pick(ko, ok, 'avantage')).toBe(ok);
    expect(pick(ok, ko, 'desavantage')).toBe(ko);
    expect(pick(ko, ok, 'normal')).toBe(ko);
  });
});

describe('stress et panique', () => {
  it('borne le stress entre 2 et 20 et signale le dépassement', () => {
    expect(applyStress(19, 3)).toEqual({ stress: 20, overflow: 2 });
    expect(applyStress(3, -5)).toEqual({ stress: 2, overflow: 0 });
  });
  it('panique si d20 ≤ stress', () => {
    expect(isPanic(5, 5)).toBe(true);
    expect(isPanic(6, 5)).toBe(false);
  });
});
