// Garde les pions du tableau alignés sur la base, pour la partie liée au tableau.
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { suivrePartie } from '../data/partie';
import { partieDuTableau, synchroniserPions } from './pions';

let suivie: string | null = null;
let arreter: (() => void) | null = null;
let enCours = Promise.resolve();

/** Démarre (ou redémarre) le suivi si la partie liée au tableau a changé. */
export async function suivreTableau(): Promise<void> {
  if (!firebaseConfigure()) return;
  const partie = await partieDuTableau();
  if (partie === suivie) return;
  arreter?.();
  arreter = null;
  suivie = partie;
  if (!partie) return;
  const visages = new Map<string, Visage>((await chargerCatalogue()).visages.map((v) => [v.id, v]));
  arreter = await suivrePartie(partie, (persos) => {
    // Une mise à jour à la fois, pour ne pas recréer deux fois le même pion.
    enCours = enCours.then(() => synchroniserPions(partie, persos, visages)).catch(() => undefined);
  });
}
