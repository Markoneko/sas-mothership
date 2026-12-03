// Parties et personnages dans Firestore : parties/{partieId}/personnages/{persoId}.
import {
  addDoc, collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch, type Unsubscribe,
} from 'firebase/firestore';
import { ficheDeTest, normaliserFiche, type Fiche } from '../core/fiche';
import type { Visage } from '../core/portraits';
import { validerTable, type TablePanique } from '../core/panique';
import { base } from './firebase';

export interface Personnage extends Fiche { id: string }

/** Crée une partie de test avec un personnage par visage. Renvoie l'identifiant de la partie. */
export async function creerPartieTest(visages: Visage[]): Promise<string> {
  const db = await base();
  const partie = await addDoc(collection(db, 'parties'), { nom: 'Partie de test', creee: serverTimestamp() });
  const lot = writeBatch(db);
  for (const v of visages) {
    lot.set(doc(collection(db, 'parties', partie.id, 'personnages')), { ...ficheDeTest(v), maj: serverTimestamp() });
  }
  await lot.commit();
  return partie.id;
}

/**
 * Ajoute un personnage de test par visage donné, sans toucher aux autres.
 * Identifiant fixe `pj-<visage>` : si deux Comlinks complètent la partie en même temps,
 * ils écrivent le même document, donc pas de doublon.
 */
export async function ajouterPersonnages(partieId: string, visages: Visage[]): Promise<void> {
  const db = await base();
  await Promise.allSettled(visages.map((v) =>
    setDoc(doc(db, 'parties', partieId, 'personnages', `pj-${v.id}`), { ...ficheDeTest(v), maj: serverTimestamp() })));
}

export async function partieExiste(partieId: string): Promise<boolean> {
  const db = await base();
  return (await getDoc(doc(db, 'parties', partieId))).exists();
}

/** Suit tous les personnages d'une partie. */
export async function suivrePartie(partieId: string, rappel: (p: Personnage[]) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(collection(db, 'parties', partieId, 'personnages'), (snap) =>
    rappel(snap.docs.map((d) => ({ id: d.id, ...normaliserFiche(d.data() as Fiche) })).sort((a, b) => a.nom.localeCompare(b.nom))),
  );
}

/** Suit un personnage ; `null` s'il n'existe pas (lien invalide). */
export async function suivrePersonnage(
  partieId: string, persoId: string, rappel: (p: Personnage | null) => void, erreur: (e: Error) => void,
): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(
    doc(db, 'parties', partieId, 'personnages', persoId),
    (d) => rappel(d.exists() ? { id: d.id, ...normaliserFiche(d.data() as Fiche) } : null),
    erreur,
  );
}

/** Champs de la fiche modifiables depuis le téléphone ou le Comlink (le nom et le visage restent fixes). */
export type ModifFiche = Partial<Omit<Fiche, 'nom' | 'visage'>>;

export async function majPersonnage(partieId: string, persoId: string, modif: ModifFiche) {
  const db = await base();
  await updateDoc(doc(db, 'parties', partieId, 'personnages', persoId), { ...modif, maj: serverTimestamp() });
}

/** Suit la table de panique de la partie ; `null` tant qu'aucune table valide n'a été importée. */
export async function suivreTablePanique(partieId: string, rappel: (t: TablePanique | null) => void): Promise<Unsubscribe> {
  const db = await base();
  return onSnapshot(doc(db, 'parties', partieId), (d) => {
    const t = validerTable(d.data()?.tablePanique);
    rappel(typeof t === 'string' ? null : t);
  }, () => rappel(null));
}

/** Enregistre la table de panique de la partie (déjà validée par `validerTable`). */
export async function majTablePanique(partieId: string, table: TablePanique) {
  const db = await base();
  await updateDoc(doc(db, 'parties', partieId), { tablePanique: table });
}

/** Lien privé vers la fiche téléphone, à côté de la page courante. */
export const lienTelephone = (partieId: string, persoId: string, page: string = location.href): string =>
  new URL(`mobile.html?p=${encodeURIComponent(partieId)}&pj=${encodeURIComponent(persoId)}`, page).href;
