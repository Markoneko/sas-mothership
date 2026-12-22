// Ce que seul le Warden lit, par mission (capacités « blessures » et « scenario ») : scenarios/{missionId}.
//   { scenario, chapitres, modeles, donnes, reveles, notes } : le fichier chargé et l'état du moment
//   { mort: { [persoId]: jet } } : les jets de mort secrets
// Séparé de `missions`, que les joueurs lisent. L'appli des joueurs n'ouvre jamais ce document.
import { deleteField, doc, onSnapshot, runTransaction, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import type { JetDeMort } from '../core/blessures';
import type { Catalogue } from '../core/equipement';
import { normaliserFiche, type Fiche } from '../core/fiche';
import {
  donnerPieces, noterDon, noterRevelation, revelerPiece, scenarioVide, trouverPiece, type Piece, type Scenario,
} from '../core/scenario';
import { base } from './firebase';

/** Suit les jets de mort secrets d'une mission, par PJ. */
export async function suivreMorts(missionId: string, rappel: (m: Record<string, JetDeMort>) => void): Promise<Unsubscribe> {
  return onSnapshot(doc(await base(), 'scenarios', missionId), (d) => rappel((d.data()?.mort ?? {}) as Record<string, JetDeMort>), () => rappel({}));
}

/** Garde le jet de mort d'un PJ, ou l'efface (`null`). */
export async function noterMort(missionId: string, persoId: string, jet: JetDeMort | null) {
  await setDoc(doc(await base(), 'scenarios', missionId), { mort: { [persoId]: jet ?? deleteField() } }, { merge: true });
}

const CHAMPS = ['scenario', 'chapitres', 'modeles', 'donnes', 'reveles', 'notes'] as const;
const lire = (x: Partial<Scenario> | undefined): Scenario =>
  x?.chapitres?.length ? { ...scenarioVide(), ...Object.fromEntries(CHAMPS.filter((k) => x[k] !== undefined).map((k) => [k, x[k]])) } : scenarioVide();
/** Sans les valeurs `undefined`, que Firestore refuse. */
const propre = (s: Scenario): Scenario => JSON.parse(JSON.stringify(s));

/** Suit le scénario d'une mission ; un scénario vide si rien n'est chargé. */
export async function suivreScenario(missionId: string, rappel: (s: Scenario) => void): Promise<Unsubscribe> {
  return onSnapshot(doc(await base(), 'scenarios', missionId), (d) => rappel(lire(d.data())), () => rappel(scenarioVide()));
}

/** Relit, change et réécrit le scénario d'un seul bloc : le téléphone et le Comlink du Warden ne s'écrasent pas. */
export async function modifierScenario(missionId: string, f: (s: Scenario) => Scenario): Promise<void> {
  const db = await base();
  const ref = doc(db, 'scenarios', missionId);
  await runTransaction(db, async (t) => { t.set(ref, propre(f(lire((await t.get(ref)).data()))), { mergeFields: [...CHAMPS] }); });
}

/** Change ensemble les fiches de plusieurs PJ et le scénario. */
async function avecFiches(missionId: string, persoIds: (s: Scenario) => string[], f: (s: Scenario, id: string, fiche: Fiche) => { s: Scenario; modif: Partial<Fiche> },
  fin: (s: Scenario) => Scenario = (s) => s) {
  const db = await base();
  const ref = doc(db, 'scenarios', missionId);
  await runTransaction(db, async (t) => {
    let s = lire((await t.get(ref)).data());
    const fiches = (await Promise.all(persoIds(s).map((id) => t.get(doc(db, 'personnages', id))))).filter((d) => d.exists() && !d.data().supprime);
    for (const d of fiches) {
      const r = f(s, d.id, normaliserFiche(d.data() as Fiche));
      s = r.s;
      t.update(d.ref, { ...r.modif, maj: serverTimestamp() });
    }
    t.set(ref, propre(fin(s)), { mergeFields: [...CHAMPS] });
  });
}

/** Donne des objets à des PJ. Renvoie les objets refusés faute de place, par PJ. */
export async function donner(missionId: string, pieces: Piece[], persoIds: string[], cat: Catalogue | null): Promise<Record<string, Piece[]>> {
  let refus: Record<string, Piece[]> = {};
  await avecFiches(missionId, () => { refus = {}; return persoIds; }, (s, id, fiche) => {
    const r = donnerPieces(fiche, pieces, cat, s.reveles);
    if (r.refuses.length) refus[id] = r.refuses;
    return { s: pieces.filter((p) => !r.refuses.includes(p)).reduce((x, p) => noterDon(x, p.id, id), s), modif: r.modif };
  });
  return refus;
}

/** Révèle le vrai nom d'un objet, et son texte vert si demandé, à tous les PJ qui l'ont reçu. */
export async function reveler(missionId: string, pieceId: string, avecNote: boolean, cat: Catalogue | null): Promise<void> {
  await avecFiches(missionId, (s) => s.donnes[pieceId] ?? [], (s, _id, fiche) => {
    const p = trouverPiece(s, pieceId);
    return { s, modif: p ? revelerPiece(fiche, p, cat, avecNote, s.reveles.includes(pieceId)) : {} };
  }, (s) => noterRevelation(s, pieceId, avecNote));
}
