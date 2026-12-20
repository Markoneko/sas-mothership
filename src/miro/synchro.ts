// Garde les pions du tableau alignés sur la base : les PJ de la mission du tableau.
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { suivreMembres, type Personnage } from '../data/mission';
import { missionDuTableau, synchroniserPions } from './pions';
import { annoncerJets } from './annonce';

const suivis = new Map<string, () => void>();
const connus = new Map<string, Personnage[]>();
let visages: Map<string, Visage> | null = null;
let enCours = Promise.resolve();

function maj(cle: string, ps: Personnage[]) {
  connus.set(cle, ps);
  const tous = [...connus.values()].flat();
  // Une mise à jour à la fois, pour ne pas recréer deux fois le même pion.
  enCours = enCours.then(() => synchroniserPions(tous, visages!)).catch(() => undefined);
  // Option C (jet-libre) : le dernier jet s'affiche quelques secondes sous le pion.
  annoncerJets(ps).catch(() => undefined);
}

/** Démarre le suivi de ce qui a été ajouté au tableau depuis le dernier appel. */
export async function suivreTableau(): Promise<void> {
  if (!firebaseConfigure()) return;
  const mission = await missionDuTableau();
  const voulus = mission ? [`e:${mission}`] : [];
  for (const [cle, stop] of suivis) if (!voulus.includes(cle)) { stop(); suivis.delete(cle); connus.delete(cle); }
  for (const cle of voulus) {
    if (suivis.has(cle)) continue;
    suivis.set(cle, () => undefined);
    visages ??= new Map((await chargerCatalogue()).visages.map((v) => [v.id, v]));
    const id = cle.slice(2);
    const stop = await suivreMembres(id, (ps) => maj(cle, ps));
    suivis.set(cle, stop);
  }
}
