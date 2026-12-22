// Ce que seul le Warden lit, par mission (capacités « blessures » et « scenario ») : scenarios/{missionId}.
// Séparé de `missions`, que les joueurs lisent. Pour l'instant : les jets de mort secrets ({ mort: { [persoId]: jet } }).
import { deleteField, doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import type { JetDeMort } from '../core/blessures';
import { base } from './firebase';

/** Suit les jets de mort secrets d'une mission, par PJ. */
export async function suivreMorts(missionId: string, rappel: (m: Record<string, JetDeMort>) => void): Promise<Unsubscribe> {
  return onSnapshot(doc(await base(), 'scenarios', missionId), (d) => rappel((d.data()?.mort ?? {}) as Record<string, JetDeMort>), () => rappel({}));
}

/** Garde le jet de mort d'un PJ, ou l'efface (`null`). */
export async function noterMort(missionId: string, persoId: string, jet: JetDeMort | null) {
  await setDoc(doc(await base(), 'scenarios', missionId), { mort: { [persoId]: jet ?? deleteField() } }, { merge: true });
}
