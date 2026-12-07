// Garde les pions du tableau alignés sur la base, pour l'équipage du tableau.
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { suivreMembres } from '../data/equipage';
import { equipageDuTableau, synchroniserPions } from './pions';

let suivi: string | null = null;
let arreter: (() => void) | null = null;
let visages: Map<string, Visage> | null = null;
let enCours = Promise.resolve();

/** Démarre (ou redémarre) le suivi si l'équipage du tableau a changé. */
export async function suivreTableau(): Promise<void> {
  if (!firebaseConfigure()) return;
  const id = await equipageDuTableau();
  if (id === suivi) return;
  arreter?.();
  arreter = null;
  suivi = id;
  if (!id) return;
  visages ??= new Map((await chargerCatalogue()).visages.map((v) => [v.id, v]));
  const catalogue = visages;
  arreter = await suivreMembres(id, (ps) => {
    // Une mise à jour à la fois, pour ne pas recréer deux fois le même pion.
    enCours = enCours.then(() => synchroniserPions(ps, catalogue)).catch(() => undefined);
  });
}
