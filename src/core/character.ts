// Modèle d'un personnage (PJ). Ne dépend ni de Miro ni de Firebase.
// Vocabulaire : voir gestion_projet/glossaire.md.

export const STATS = [
  ['force', 'Force'],
  ['vitesse', 'Vitesse'],
  ['intellect', 'Intellect'],
  ['combat', 'Combat'],
] as const;

export const SAVES = [
  ['mental', 'Santé mentale'],
  ['peur', 'Peur'],
  ['corps', 'Corps'],
] as const;

export type StatKey = (typeof STATS)[number][0];
export type SaveKey = (typeof SAVES)[number][0];

export interface Character {
  id: string;
  name: string;
  cls: string;
  /** Identifiant du portrait dans le catalogue (assets/portraits/out/catalogue.json). */
  portraitId?: string;
  stats: Record<StatKey, number>;
  saves: Record<SaveKey, number>;
  hp: number;
  hpMax: number;
  wounds: number;
  woundsMax: number;
  stress: number;
}

export const STRESS_MIN = 2;
export const STRESS_MAX = 20;

export const newId = (): string =>
  'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function blankCharacter(): Character {
  return {
    id: newId(),
    name: 'Nouvelle recrue',
    cls: '',
    stats: { force: 30, vitesse: 30, intellect: 30, combat: 30 },
    saves: { mental: 20, peur: 20, corps: 20 },
    hp: 10,
    hpMax: 10,
    wounds: 0,
    woundsMax: 2,
    stress: STRESS_MIN,
  };
}
