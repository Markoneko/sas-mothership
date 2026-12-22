import { useEffect, useState } from 'react';
import type { Mission } from '../core/mission';
import type { TablePanique } from '../core/panique';
import type { JetDeMort, TablesBlessures } from '../core/blessures';
import { noterMort, suivreMorts } from '../data/scenario';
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
 * Suit un PJ, sa mission, les membres de la mission, la table de panique et celle des blessures (communes à toute la table).
 * `p` vaut `undefined` pendant le chargement et `null` si le lien ne mène à rien.
 */
export function usePJ(persoId: string) {
  const [p, setP] = useState<Personnage | null | undefined>(undefined);
  const [mission, setMission] = useState<Mission | null>(null);
  const [membres, setMembres] = useState<Personnage[]>([]);
  const [table, setTable] = useState<TablePanique | null>(null);
  const [blessures, setBlessures] = useState<TablesBlessures | null>(null);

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
    suivreTablePanique((t, b) => { setTable(t); setBlessures(b); }).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [persoId]);

  return { p, mission, membres, table, blessures };
}

/** Jet de mort secret d'un PJ, pour le Warden seulement ; `undefined` si le PJ n'a pas de mission ou si l'écran n'est pas celui du Warden. */
export function useJetMort(missionId: string, persoId: string) {
  const [morts, setMorts] = useState<Record<string, JetDeMort>>({});
  useEffect(() => {
    setMorts({});
    if (!missionId) return;
    const ab = abonnements();
    suivreMorts(missionId, setMorts).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [missionId]);
  if (!missionId || !persoId) return undefined;
  return { jet: morts[persoId], noter: (j: JetDeMort | null) => { noterMort(missionId, persoId, j).catch(() => undefined); } };
}
