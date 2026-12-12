// Tables du livre (capacité « creation ») : tables/livre dans Firestore, importées UNE fois par le Warden
// depuis le Comlink, lues par tout téléphone connecté. Le fichier source reste hors du dépôt public.
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { validerTablesLivre, type TablesLivre } from '../core/creation';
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
