import { useEffect, useMemo, useState } from 'react';
import { dictionnaire, type Catalogue, type Dico } from '../core/equipement';
import type { TablesLivre } from '../core/creation';
import { lireCatalogue, lireTablesLivreUneFois } from '../data/tables';

/** Catalogue d'équipement : undefined pendant la lecture, null s'il n'est pas importé. */
export function useCatalogue(): Catalogue | null | undefined {
  const [c, setC] = useState<Catalogue | null | undefined>(undefined);
  useEffect(() => {
    let vivant = true;
    lireCatalogue().then((x) => vivant && setC(x));
    return () => { vivant = false; };
  }, []);
  return c;
}

/** Catalogue et dictionnaire FR / EN des tables du livre, pour afficher le matériel dans la langue choisie. */
export function useTraductions(): { cat: Catalogue | null | undefined; dico: Dico | null } {
  const cat = useCatalogue();
  const [tables, setTables] = useState<TablesLivre | null>(null);
  useEffect(() => {
    let vivant = true;
    lireTablesLivreUneFois().then((t) => vivant && setTables(t));
    return () => { vivant = false; };
  }, []);
  const dico = useMemo(() => dictionnaire(tables, cat), [tables, cat]);
  return { cat, dico };
}
