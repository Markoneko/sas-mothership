// Équipages et personnages dans Firestore (capacités « equipage » et « donnees-partie »).
//   joueurs/{id}      : nom, initiales, cree (l'identifiant est le badge)
//   equipages/{id}    : nom, statut (actif | archive), tablePanique, cree
//   personnages/{id}  : la fiche, avec `joueur` et `equipage` ('' si aucun)
//   visages/{visage}  : { personnage, reserve, pris } pour qu'un portrait ne serve qu'à un PJ
import {
  collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, runTransaction, serverTimestamp, setDoc, updateDoc, where,
  writeBatch, type Unsubscribe,
} from 'firebase/firestore';
import { normaliserFiche, nouvelleFiche, type Fiche } from '../core/fiche';
import { nettoyerNom, normaliserInitiale, visageLibre, visibles, type Equipage, type Reservation } from '../core/equipage';
import { validerTable, type TablePanique } from '../core/panique';
import { base } from './firebase';

export interface Personnage extends Fiche { id: string }

/** Champs de la fiche modifiables depuis le téléphone ou le Comlink (le nom et le visage restent fixes). */
export type ModifFiche = Partial<Omit<Fiche, 'nom' | 'visage' | 'initiale' | 'joueur'>>;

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
    rappel(visibles(snap.docs.map((d) => lirePerso(d.id, d.data()))).sort((a, b) => a.nom.localeCompare(b.nom))));
}

/**
 * Supprime un PJ (proposition supprimer-pj) : la fiche reste dans la base, marquée supprimée et sans équipage,
 * et son portrait redevient libre tout de suite, en une seule transaction.
 */
export async function supprimerPJ(persoId: string): Promise<void> {
  const db = await base();
  await runTransaction(db, async (t) => {
    const ref = doc(db, 'personnages', persoId);
    const d = await t.get(ref);
    if (!d.exists()) return;
    const visage = (d.data() as Fiche).visage;
    const v = visage ? await t.get(doc(db, 'visages', visage)) : null;
    t.update(ref, { supprime: true, equipage: '', maj: serverTimestamp() });
    if (v?.exists() && (v.data() as Reservation).personnage === persoId) t.delete(v.ref);
  });
}

/**
 * Fin de la création : écrit le PJ et marque son visage comme pris, en une seule fois.
 * Refusé (false) si le visage a été pris entre-temps.
 */
export async function creerPersonnage(
  persoId: string, c: Pick<Fiche, 'nom' | 'initiale' | 'visage' | 'motSecurite' | 'equipage' | 'joueur'>,
  /** Ce que la création guidée a rempli (stats, classe, compétences, équipement…). */
  extra: Partial<Fiche> = {},
): Promise<boolean> {
  const db = await base();
  return runTransaction(db, async (t) => {
    const ref = doc(db, 'visages', c.visage);
    const r = (await t.get(ref)).data() as Reservation | undefined;
    if (!visageLibre(r, Date.now(), persoId)) return false;
    t.set(ref, { personnage: persoId, reserve: Date.now(), pris: true });
    t.set(doc(db, 'personnages', persoId), { ...nouvelleFiche(c, extra), cree: serverTimestamp(), maj: serverTimestamp() });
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

// ---------- Joueurs ----------

export interface Joueur { id: string; nom: string; initiales: string }

const lireJoueur = (id: string, d: Record<string, unknown>): Joueur => ({
  id, nom: typeof d.nom === 'string' ? d.nom : '', initiales: typeof d.initiales === 'string' ? d.initiales : '',
});

/** Crée le badge d'un joueur ; renvoie son identifiant (le badge). */
export async function creerJoueur(nom: string, initiales: string): Promise<string> {
  const ref = doc(collection(await base(), 'joueurs'));
  await setDoc(ref, { nom: nettoyerNom(nom), initiales: normaliserInitiale(initiales), cree: serverTimestamp() });
  return ref.id;
}

export async function lireJoueurParId(id: string): Promise<Joueur | null> {
  const d = await getDoc(doc(await base(), 'joueurs', id));
  return d.exists() ? lireJoueur(d.id, d.data()) : null;
}

/** Suit les PJ d'un joueur, triés par nom. */
export async function suivreMesPJ(joueurId: string, rappel: (p: Personnage[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(query(collection(db, 'personnages'), where('joueur', '==', joueurId)), (snap) =>
    rappel(visibles(snap.docs.map((d) => lirePerso(d.id, d.data()))).sort((a, b) => a.nom.localeCompare(b.nom))));
}

/** Rattache un PJ créé sans badge à un joueur. Refusé si le PJ n'existe pas ou a déjà un joueur. */
export async function rattacherPJ(persoId: string, joueurId: string): Promise<'ok' | 'introuvable' | 'deja'> {
  const db = await base();
  const d = await getDoc(doc(db, 'personnages', persoId));
  if (!d.exists()) return 'introuvable';
  if (d.data().joueur) return 'deja';
  await updateDoc(d.ref, { joueur: joueurId, maj: serverTimestamp() });
  return 'ok';
}

// ---------- Équipages ----------

const lireEquipage = (id: string, d: Record<string, unknown>): Equipage => ({
  id,
  nom: typeof d.nom === 'string' ? d.nom : 'Équipage',
  statut: d.statut === 'archive' ? 'archive' : 'actif',
});

/** Crée un équipage (Warden) ; renvoie son identifiant. */
export async function creerEquipage(nom: string): Promise<string> {
  const ref = doc(collection(await base(), 'equipages'));
  await setDoc(ref, { nom: nettoyerNom(nom) || 'Équipage', statut: 'actif', cree: serverTimestamp() });
  return ref.id;
}

/** Suit un équipage ; `null` s'il n'existe pas. */
export async function suivreEquipage(equipageId: string, rappel: (e: Equipage | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'equipages', equipageId), (d) => rappel(d.exists() ? lireEquipage(d.id, d.data()) : null),
    () => rappel(null));
}

/** Suit les équipages actifs (pour embarquer), triés par nom. */
export async function suivreEquipagesActifs(rappel: (e: Equipage[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(query(collection(db, 'equipages'), where('statut', '==', 'actif')), (snap) =>
    rappel(snap.docs.map((d) => lireEquipage(d.id, d.data())).sort((a, b) => a.nom.localeCompare(b.nom))), () => rappel([]));
}

/** Le PJ embarque dans cet équipage, ou le quitte ('' : libre). Son lien ne change pas. */
export const embarquer = (persoId: string, equipageId: string) => majPersonnage(persoId, { equipage: equipageId });

export async function renommerEquipage(equipageId: string, nom: string) {
  const n = nettoyerNom(nom);
  if (!n) return;
  await updateDoc(doc(await base(), 'equipages', equipageId), { nom: n });
}

/** L'équipage disparaît : archivé, et ses PJ redeviennent libres. */
export async function faireDisparaitre(equipageId: string) {
  const db = await base();
  const pjs = await getDocs(query(collection(db, 'personnages'), where('equipage', '==', equipageId)));
  const lot = writeBatch(db);
  pjs.docs.forEach((d) => lot.update(d.ref, { equipage: '', maj: serverTimestamp() }));
  lot.update(doc(db, 'equipages', equipageId), { statut: 'archive' });
  await lot.commit();
}

/** Le Warden réactive un équipage disparu : il est de nouveau proposé. */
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

