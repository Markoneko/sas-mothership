// Fiche minimale d'un personnage dans une partie (capacité « donnees-partie »). Sans Miro ni Firebase.
import { STRESS_MAX, STRESS_MIN } from './character';
import { libelle, type Etat, type Visage } from './portraits';

export interface Fiche {
  nom: string;
  /** Identifiant du visage dans le catalogue, par ex. `sc-f-01`. */
  visage: string;
  etat: Etat;
  stress: number;
}

/** Fiche de départ d'une partie de test : un personnage par visage, état normal, stress 2. */
export const ficheDeTest = (v: Visage): Fiche => ({ nom: libelle(v), visage: v.id, etat: 'normal', stress: STRESS_MIN });

/** Nouveau stress après +1 / −1, borné entre 2 et 20. */
export const stressBorne = (stress: number, delta: number): number =>
  Math.max(STRESS_MIN, Math.min(STRESS_MAX, stress + delta));
