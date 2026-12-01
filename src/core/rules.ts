// Règles de jet, reprises de la V0 (1re édition, de mémoire : à confronter au livre).
import { STRESS_MAX, STRESS_MIN } from './character';

export interface RollResult {
  /** Valeur du d100, de 0 à 99. */
  n: number;
  ok: boolean;
  /** Double (00, 11, 22…). */
  crit: boolean;
  /** 3 réussite critique, 2 réussite, 1 échec, 0 échec critique. */
  rank: 0 | 1 | 2 | 3;
}

export type RollMode = 'normal' | 'avantage' | 'desavantage';

/** Réussite si le d100 est strictement inférieur à la cible ; critique sur un double. */
export function evalRoll(n: number, target: number): RollResult {
  const crit = Math.floor(n / 10) === n % 10;
  const ok = n < target;
  const rank = ok ? (crit ? 3 : 2) : crit ? 0 : 1;
  return { n, ok, crit, rank };
}

/** Avantage : on garde le meilleur des deux jets ; désavantage : le pire. */
export function pick(a: RollResult, b: RollResult, mode: RollMode): RollResult {
  if (mode === 'normal') return a;
  const bBetter = b.rank > a.rank || (b.rank === a.rank && b.n < a.n);
  if (mode === 'avantage') return bBetter ? b : a;
  return bBetter ? a : b;
}

/** Applique un delta de stress, borné entre 2 et 20. `overflow` = ce qui dépasse 20. */
export function applyStress(stress: number, delta: number): { stress: number; overflow: number } {
  const want = stress + delta;
  return {
    stress: Math.max(STRESS_MIN, Math.min(STRESS_MAX, want)),
    overflow: Math.max(0, want - STRESS_MAX),
  };
}

/** Jet de panique : d20, panique si le résultat est inférieur ou égal au stress. */
export const isPanic = (d20: number, stress: number): boolean => d20 <= stress;
