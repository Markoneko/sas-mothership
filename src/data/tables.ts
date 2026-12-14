// Tables du livre (capacité « creation ») : tables/livre dans Firestore, importées UNE fois par le Warden
// depuis le Comlink, lues par tout téléphone connecté. Le fichier source reste hors du dépôt public.
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { validerTablesLivre, type TablesLivre } from '../core/creation';
import { validerCatalogue, type Catalogue } from '../core/equipement';
import { base } from './firebase';

/** Les tables importées, ou null si le Warden ne les a pas encore importées. */
export async function lireTablesLivre(): Promise<TablesLivre | null> {
  const snap = await getDoc(doc(await base(), 'tables', 'livre'));
  if (!snap.exists()) return null;
  const t = validerTablesLivre(snap.data());
  return typeof t === 'string' ? null : t;
}

export async function importerTablesLivre(t: TablesLivre) {
  await setDoc(doc(await base(), 'tables', 'livre'), t);
}

// Catalogue d'équipement (capacité « equipement ») : tables/equipement, même circuit que tables/livre.
let catalogue: Promise<Catalogue | null> | null = null;

/** Le catalogue importé (lu une fois par page), ou null si le Warden ne l'a pas encore importé. */
export function lireCatalogue(): Promise<Catalogue | null> {
  catalogue ??= (async () => {
    const snap = await getDoc(doc(await base(), 'tables', 'equipement'));
    if (!snap.exists()) return null;
    const c = validerCatalogue(snap.data());
    return typeof c === 'string' ? null : c;
  })().catch(() => { catalogue = null; return null; });
  return catalogue;
}

export async function importerCatalogue(c: Catalogue) {
  await setDoc(doc(await base(), 'tables', 'equipement'), c);
  catalogue = Promise.resolve(c);
}

let livre: Promise<TablesLivre | null> | null = null;
/** Tables du livre lues une fois par page (affichage du matériel dans les deux langues). */
export function lireTablesLivreUneFois(): Promise<TablesLivre | null> {
  livre ??= lireTablesLivre().catch(() => { livre = null; return null; });
  return livre;
}
