import { useEffect, useState } from 'react';
import type { Mission } from '../core/mission';
import type { TablePanique } from '../core/panique';
import { suivreMission, suivreMembres, suivrePersonnage, suivreTablePanique, type Personnage } from '../data/mission';

/** Abonnements Firestore d'un effet React : ceux qui arrivent après la fin de l'effet sont coupés aussitôt. */
export function abonnements() {
  const stops: (() => void)[] = [];
  let fini = false;
  return {
    garder: (u: () => void) => { if (fini) u(); else stops.push(u); },
    arreter: () => { fini = true; stops.forEach((s) => s()); },
  };
}

/**
 * Suit un PJ, sa mission, les membres de la mission et la table de panique (commune à toute la table).
 * `p` vaut `undefined` pendant le chargement et `null` si le lien ne mène à rien.
 */
export function usePJ(persoId: string) {
  const [p, setP] = useState<Personnage | null | undefined>(undefined);
  const [mission, setMission] = useState<Mission | null>(null);
  const [membres, setMembres] = useState<Personnage[]>([]);
  const [table, setTable] = useState<TablePanique | null>(null);

  useEffect(() => {
    if (!persoId) { setP(null); return; }
    setP(undefined);
    const ab = abonnements();
    suivrePersonnage(persoId, setP, () => setP(null)).then(ab.garder).catch(() => setP(null));
    return ab.arreter;
  }, [persoId]);

  const missionId = p?.mission ?? '';
  useEffect(() => {
    setMission(null); setMembres([]);
    if (!missionId) return;
    const ab = abonnements();
    suivreMission(missionId, setMission).then(ab.garder).catch(() => undefined);
    suivreMembres(missionId, setMembres).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [missionId]);

  // Une seule table de panique pour toute la table : les PJ libres l'ont aussi (recette interface-anglaise R6).
  useEffect(() => {
    if (!persoId) return;
    const ab = abonnements();
    suivreTablePanique(setTable).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [persoId]);

  return { p, mission, membres, table };
}
