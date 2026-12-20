// Missions et personnages dans Firestore (capacités « mission » et « donnees-partie »).
//   joueurs/{id}      : nom, initiales, cree (l'identifiant est le badge)
//   noms/{clé du nom} : { joueur, empreinte, sel } pour se connecter par nom et mot de passe
//   missions/{id}     : nom, statut (actif | archive), cree
//   personnages/{id}  : la fiche, avec `joueur` ('' : PJ prétiré) et `mission` ('' : libre)
//   tables/panique    : { entrees } la table de panique de toute la table
//   config/warden     : { empreinte, sel } du mot de passe Warden, choisi une fois
//   visages/{visage}  : { personnage, reserve, pris } pour qu'un portrait ne serve qu'à un PJ
import {
  collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, runTransaction, serverTimestamp, setDoc, updateDoc, where,
  writeBatch, type Unsubscribe,
} from 'firebase/firestore';
import { normaliserFiche, nouvelleFiche, type Fiche } from '../core/fiche';
import { cleNomJoueur, empreinte, nettoyerNom, normaliserInitiale, visageLibre, visibles, type Mission, type Reservation } from '../core/mission';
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

/** Suit les PJ d'une mission, triés par nom. */
export async function suivreMembres(missionId: string, rappel: (p: Personnage[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(query(collection(db, 'personnages'), where('mission', '==', missionId)), (snap) =>
    rappel(visibles(snap.docs.map((d) => lirePerso(d.id, d.data()))).sort((a, b) => a.nom.localeCompare(b.nom))));
}

/**
 * Supprime un PJ (proposition supprimer-pj) : la fiche reste dans la base, marquée supprimée et sans mission,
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
    t.update(ref, { supprime: true, mission: '', maj: serverTimestamp() });
    if (v?.exists() && (v.data() as Reservation).personnage === persoId) t.delete(v.ref);
  });
}

/**
 * Fin de la création : écrit le PJ et marque son visage comme pris, en une seule fois.
 * Refusé (false) si le visage a été pris entre-temps.
 */
export async function creerPersonnage(
  persoId: string, c: Pick<Fiche, 'nom' | 'initiale' | 'visage' | 'motSecurite' | 'mission' | 'joueur'>,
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

/**
 * Crée le badge d'un joueur avec son mot de passe ; renvoie son identifiant (le badge), ou 'pris' si un joueur
 * porte déjà ce nom. `noms/{clé}` garde l'empreinte du mot de passe pour se connecter partout (décision du 20 déc.).
 */
export async function creerJoueur(nom: string, initiales: string, mot: string): Promise<string | 'pris'> {
  const db = await base();
  const cle = cleNomJoueur(nom);
  const ref = doc(collection(db, 'joueurs'));
  const sel = crypto.randomUUID();
  const e = await empreinte(mot, sel);
  return runTransaction(db, async (t) => {
    const n = doc(db, 'noms', cle);
    if ((await t.get(n)).exists()) return 'pris' as const;
    t.set(ref, { nom: nettoyerNom(nom), initiales: normaliserInitiale(initiales), cree: serverTimestamp() });
    t.set(n, { joueur: ref.id, empreinte: e, sel });
    return ref.id;
  });
}

/** Connexion d'un joueur par son nom et son mot de passe : son badge, ou la raison du refus. */
export async function connecterJoueur(nom: string, mot: string): Promise<Joueur | 'inconnu' | 'refuse'> {
  const cle = cleNomJoueur(nom);
  if (!cle) return 'inconnu';
  const db = await base();
  const d = (await getDoc(doc(db, 'noms', cle))).data();
  if (!d || typeof d.joueur !== 'string' || typeof d.sel !== 'string') return 'inconnu';
  if ((await empreinte(mot, d.sel)) !== d.empreinte) return 'refuse';
  return (await lireJoueurParId(d.joueur)) ?? 'inconnu';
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

/** Rattache un PJ prétiré (créé sans badge) à un joueur, qui lui donne ses initiales. Refusé si le PJ n'existe pas ou a déjà un joueur. */
export async function rattacherPJ(persoId: string, joueurId: string): Promise<'ok' | 'introuvable' | 'deja'> {
  const db = await base();
  const d = await getDoc(doc(db, 'personnages', persoId));
  if (!d.exists()) return 'introuvable';
  if (d.data().joueur) return 'deja';
  const j = await getDoc(doc(db, 'joueurs', joueurId));
  const initiale = j.exists() && typeof j.data().initiales === 'string' ? j.data().initiales : '';
  await updateDoc(d.ref, { joueur: joueurId, ...(initiale ? { initiale } : {}), maj: serverTimestamp() });
  return 'ok';
}

// ---------- Missions ----------

const lireMission = (id: string, d: Record<string, unknown>): Mission => ({
  id,
  nom: typeof d.nom === 'string' ? d.nom : 'Mission',
  statut: d.statut === 'archive' ? 'archive' : 'actif',
});

/** Crée une mission (Warden) ; renvoie son identifiant. */
export async function creerMission(nom: string): Promise<string> {
  const ref = doc(collection(await base(), 'missions'));
  await setDoc(ref, { nom: nettoyerNom(nom) || 'Mission', statut: 'actif', cree: serverTimestamp() });
  return ref.id;
}

/** Suit une mission ; `null` s'il n'existe pas. */
export async function suivreMission(missionId: string, rappel: (e: Mission | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'missions', missionId), (d) => rappel(d.exists() ? lireMission(d.id, d.data()) : null),
    () => rappel(null));
}

/** Suit les missions en cours (pour embarquer), triées par nom. */
export async function suivreMissionsActives(rappel: (e: Mission[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(query(collection(db, 'missions'), where('statut', '==', 'actif')), (snap) =>
    rappel(snap.docs.map((d) => lireMission(d.id, d.data())).sort((a, b) => a.nom.localeCompare(b.nom))), () => rappel([]));
}

/** Le PJ embarque dans cette mission, ou le quitte ('' : libre). Son lien ne change pas. */
export const embarquer = (persoId: string, missionId: string) => majPersonnage(persoId, { mission: missionId });

export async function renommerMission(missionId: string, nom: string) {
  const n = nettoyerNom(nom);
  if (!n) return;
  await updateDoc(doc(await base(), 'missions', missionId), { nom: n });
}

/** Le Warden termine la mission : elle est archivée et ses PJ redeviennent libres. */
export async function terminerMission(missionId: string) {
  const db = await base();
  const pjs = await getDocs(query(collection(db, 'personnages'), where('mission', '==', missionId)));
  const lot = writeBatch(db);
  pjs.docs.forEach((d) => lot.update(d.ref, { mission: '', maj: serverTimestamp() }));
  lot.update(doc(db, 'missions', missionId), { statut: 'archive' });
  await lot.commit();
}

/** Le Warden réactive une mission terminée : elle est de nouveau proposée. */
export async function reactiverMission(missionId: string) {
  await updateDoc(doc(await base(), 'missions', missionId), { statut: 'actif' });
}

// ---------- Table de panique (une seule pour toute la table, proposition mission-et-warden) ----------

/** Suit la table de panique de la table ; `null` tant que le Warden n'en a pas importé une valide. */
export async function suivreTablePanique(rappel: (t: TablePanique | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'tables', 'panique'), (d) => {
    const t = validerTable(d.data()?.entrees);
    rappel(typeof t === 'string' ? null : t);
  }, () => rappel(null));
}

/** Enregistre la table de panique de la table (déjà validée par `validerTable`). Warden. */
export async function importerTablePanique(table: TablePanique) {
  await setDoc(doc(await base(), 'tables', 'panique'), { entrees: table });
}

// ---------- Mot de passe Warden (config/warden) ----------

export interface ConfigWarden { empreinte: string; sel: string }

/** L'empreinte du mot de passe Warden, ou null s'il n'a pas encore été choisi. */
export async function lireConfigWarden(): Promise<ConfigWarden | null> {
  const d = await getDoc(doc(await base(), 'config', 'warden'));
  const x = d.data();
  return x && typeof x.empreinte === 'string' && typeof x.sel === 'string' ? { empreinte: x.empreinte, sel: x.sel } : null;
}

/** Choisit le mot de passe Warden, une seule fois (les règles refusent tout changement ensuite). */
export async function creerConfigWarden(c: ConfigWarden) {
  await setDoc(doc(await base(), 'config', 'warden'), c);
}
