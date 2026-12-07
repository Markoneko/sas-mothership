// Équipages et personnages dans Firestore (capacités « equipage » et « donnees-partie »).
//   equipages/{id}    : nom, code, statut (actif | archive), tablePanique, cree
//   codes/{CODE}      : { equipage } pour rejoindre par code sans pouvoir lister les équipages
//   personnages/{id}  : la fiche, avec `equipage` ('' si aucun)
//   visages/{visage}  : { personnage, reserve, pris } pour qu'un portrait ne serve qu'à un PJ
import {
  collection, deleteDoc, doc, getDoc, onSnapshot, query, runTransaction, serverTimestamp, updateDoc, where, type Unsubscribe,
} from 'firebase/firestore';
import { normaliserFiche, nouvelleFiche, type Fiche } from '../core/fiche';
import {
  genererCode, nettoyerNom, normaliserCode, visageLibre, type Equipage, type Reservation,
} from '../core/equipage';
import { validerTable, type TablePanique } from '../core/panique';
import { base } from './firebase';

export interface Personnage extends Fiche { id: string }

/** Champs de la fiche modifiables depuis le téléphone ou le Comlink (le nom et le visage restent fixes). */
export type ModifFiche = Partial<Omit<Fiche, 'nom' | 'visage' | 'initiale'>>;

const lirePerso = (id: string, d: unknown): Personnage => ({ id, ...normaliserFiche(d as Fiche) });

// ---------- Personnages ----------

/** Nouvel identifiant de PJ, impossible à deviner (il sert de lien privé). */
export async function nouvelIdPersonnage(): Promise<string> {
  return doc(collection(await base(), 'personnages')).id;
}

/** Suit un personnage ; `null` s'il n'existe pas (lien invalide). */
export async function suivrePersonnage(
  persoId: string, rappel: (p: Personnage | null) => void, erreur: (e: Error) => void,
): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'personnages', persoId), (d) => rappel(d.exists() ? lirePerso(d.id, d.data()) : null), erreur);
}

export async function majPersonnage(persoId: string, modif: ModifFiche) {
  const db = await base();
  await updateDoc(doc(db, 'personnages', persoId), { ...modif, maj: serverTimestamp() });
}

/** Suit les PJ d'un équipage, triés par nom. */
export async function suivreMembres(equipageId: string, rappel: (p: Personnage[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(query(collection(db, 'personnages'), where('equipage', '==', equipageId)), (snap) =>
    rappel(snap.docs.map((d) => lirePerso(d.id, d.data())).sort((a, b) => a.nom.localeCompare(b.nom))));
}

/**
 * Fin de la création : écrit le PJ et marque son visage comme pris, en une seule fois.
 * Refusé (false) si le visage a été pris entre-temps.
 */
export async function creerPersonnage(
  persoId: string, c: Pick<Fiche, 'nom' | 'initiale' | 'visage' | 'motSecurite' | 'equipage'>,
): Promise<boolean> {
  const db = await base();
  return runTransaction(db, async (t) => {
    const ref = doc(db, 'visages', c.visage);
    const r = (await t.get(ref)).data() as Reservation | undefined;
    if (!visageLibre(r, Date.now(), persoId)) return false;
    t.set(ref, { personnage: persoId, reserve: Date.now(), pris: true });
    t.set(doc(db, 'personnages', persoId), { ...nouvelleFiche(c), cree: serverTimestamp(), maj: serverTimestamp() });
    return true;
  });
}

// ---------- Visages ----------

/** Suit les réservations de tous les visages. */
export async function suivreVisages(rappel: (r: Map<string, Reservation>) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(collection(db, 'visages'), (snap) =>
    rappel(new Map(snap.docs.map((d) => [d.id, d.data() as Reservation]))));
}

/** Réserve un visage pour le PJ en création (ou renouvelle la réservation). false s'il n'est plus libre. */
export async function reserverVisage(visageId: string, persoId: string): Promise<boolean> {
  const db = await base();
  return runTransaction(db, async (t) => {
    const ref = doc(db, 'visages', visageId);
    const r = (await t.get(ref)).data() as Reservation | undefined;
    if (!visageLibre(r, Date.now(), persoId)) return false;
    t.set(ref, { personnage: persoId, reserve: Date.now(), pris: false });
    return true;
  });
}

/** Libère tout de suite un visage réservé (création annulée, autre visage choisi, page fermée). */
export async function libererVisage(visageId: string, persoId: string): Promise<void> {
  const db = await base();
  const ref = doc(db, 'visages', visageId);
  const r = (await getDoc(ref)).data() as Reservation | undefined;
  if (r && !r.pris && r.personnage === persoId) await deleteDoc(ref);
}

// ---------- Équipages ----------

const lireEquipage = (id: string, d: Record<string, unknown>): Equipage => ({
  id,
  nom: typeof d.nom === 'string' ? d.nom : 'Équipage',
  code: typeof d.code === 'string' ? d.code : '',
  statut: d.statut === 'archive' ? 'archive' : 'actif',
});

/** Crée un équipage avec un code libre ; renvoie son identifiant. */
export async function creerEquipage(nom: string): Promise<string> {
  const db = await base();
  const ref = doc(collection(db, 'equipages'));
  for (let essai = 0; essai < 5; essai++) {
    const code = genererCode();
    const ok = await runTransaction(db, async (t) => {
      const c = doc(db, 'codes', code);
      if ((await t.get(c)).exists()) return false;
      t.set(c, { equipage: ref.id });
      t.set(ref, { nom: nettoyerNom(nom) || 'Équipage', code, statut: 'actif', cree: serverTimestamp() });
      return true;
    });
    if (ok) return ref.id;
  }
  throw new Error('Aucun code libre');
}

/** Suit un équipage ; `null` s'il n'existe pas. */
export async function suivreEquipage(equipageId: string, rappel: (e: Equipage | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'equipages', equipageId), (d) => rappel(d.exists() ? lireEquipage(d.id, d.data()) : null),
    () => rappel(null));
}

/** Équipage actif correspondant à un code tapé par un joueur, ou `null`. */
export async function trouverParCode(saisi: string): Promise<Equipage | null> {
  const code = normaliserCode(saisi);
  if (!code) return null;
  const db = await base();
  const c = await getDoc(doc(db, 'codes', code));
  const id = c.data()?.equipage;
  if (typeof id !== 'string') return null;
  const e = await getDoc(doc(db, 'equipages', id));
  if (!e.exists()) return null;
  const eq = lireEquipage(e.id, e.data());
  return eq.statut === 'actif' ? eq : null;
}

/** Le PJ quitte son équipage pour celui-ci ('' : sans équipage). Son lien ne change pas. */
export const rejoindreEquipage = (persoId: string, equipageId: string) => majPersonnage(persoId, { equipage: equipageId });

export async function renommerEquipage(equipageId: string, nom: string) {
  const n = nettoyerNom(nom);
  if (!n) return;
  await updateDoc(doc(await base(), 'equipages', equipageId), { nom: n });
}

/** L'équipage est mort : archivé, ses PJ restent lisibles mais ne sont plus modifiables. */
export async function archiverEquipage(equipageId: string) {
  await updateDoc(doc(await base(), 'equipages', equipageId), { statut: 'archive' });
}

/** Erreur réparée : l'équipage redevient actif, ses PJ sont de nouveau modifiables. */
export async function reactiverEquipage(equipageId: string) {
  await updateDoc(doc(await base(), 'equipages', equipageId), { statut: 'actif' });
}

/** Suit la table de panique de l'équipage ; `null` tant qu'aucune table valide n'a été importée. */
export async function suivreTablePanique(equipageId: string, rappel: (t: TablePanique | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'equipages', equipageId), (d) => {
    const t = validerTable(d.data()?.tablePanique);
    rappel(typeof t === 'string' ? null : t);
  }, () => rappel(null));
}

/** Enregistre la table de panique de l'équipage (déjà validée par `validerTable`). */
export async function majTablePanique(equipageId: string, table: TablePanique) {
  await updateDoc(doc(await base(), 'equipages', equipageId), { tablePanique: table });
}

