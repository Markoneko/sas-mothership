import { useEffect, useState } from 'react';
import type { Equipage } from '../core/equipage';
import type { TablePanique } from '../core/panique';
import { suivreEquipage, suivreMembres, suivrePersonnage, suivreTablePanique, type Personnage } from '../data/equipage';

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
 * Suit un PJ, son équipage, les membres de l'équipage et sa table de panique.
 * `p` vaut `undefined` pendant le chargement et `null` si le lien ne mène à rien.
 */
export function usePJ(persoId: string) {
  const [p, setP] = useState<Personnage | null | undefined>(undefined);
  const [equipage, setEquipage] = useState<Equipage | null>(null);
  const [membres, setMembres] = useState<Personnage[]>([]);
  const [table, setTable] = useState<TablePanique | null>(null);

  useEffect(() => {
    if (!persoId) { setP(null); return; }
    setP(undefined);
    const ab = abonnements();
    suivrePersonnage(persoId, setP, () => setP(null)).then(ab.garder).catch(() => setP(null));
    return ab.arreter;
  }, [persoId]);

  const equipageId = p?.equipage ?? '';
  useEffect(() => {
    setEquipage(null); setMembres([]); setTable(null);
    if (!equipageId) return;
    const ab = abonnements();
    suivreEquipage(equipageId, setEquipage).then(ab.garder).catch(() => undefined);
    suivreMembres(equipageId, setMembres).then(ab.garder).catch(() => undefined);
    suivreTablePanique(equipageId, setTable).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [equipageId]);

  return { p, equipage, membres, table };
}
