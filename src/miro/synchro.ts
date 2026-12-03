// Garde les pions du tableau alignés sur la base, pour tous les équipages du tableau.
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { suivreMembres, type Personnage } from '../data/equipage';
import { equipagesDuTableau, synchroniserPions } from './pions';

const suivis = new Map<string, () => void>();
const membres = new Map<string, Personnage[]>();
let visages: Map<string, Visage> | null = null;
let enCours = Promise.resolve();

/** Démarre le suivi des équipages ajoutés au tableau depuis le dernier appel. */
export async function suivreTableau(): Promise<void> {
  if (!firebaseConfigure()) return;
  const ids = await equipagesDuTableau();
  for (const id of ids) {
    if (suivis.has(id)) continue;
    suivis.set(id, () => undefined);
    visages ??= new Map((await chargerCatalogue()).visages.map((v) => [v.id, v]));
    const catalogue = visages;
    const stop = await suivreMembres(id, (ps) => {
      membres.set(id, ps);
      const tous = [...membres.values()].flat();
      // Une mise à jour à la fois, pour ne pas recréer deux fois le même pion.
      enCours = enCours.then(() => synchroniserPions(tous, catalogue)).catch(() => undefined);
    });
    suivis.set(id, stop);
  }
}
