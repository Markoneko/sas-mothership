import { useEffect, useState } from 'react';
import type { Catalogue } from '../core/equipement';
import { lireCatalogue } from '../data/tables';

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
