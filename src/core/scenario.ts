// Scénario d'une mission (capacité « scenario ») : chapitres, PNJ et menaces, matériel, dons et révélations.
// Sans Miro ni Firebase. Le contenu du livre n'est PAS dans le code (dépôt public) : le Warden charge un fichier privé.
import { d, d100 } from './dice';
import {
  armeDuCatalogue, armureDuCatalogue, lancerDegats, objetDuCatalogue, type Catalogue, type Ligne,
} from './equipement';
import {
  ARMES_MAX, ARMURES_MAX, OBJETS_MAX, RECU_MAX, ajouterNote, type Arme, type Armure, type Fiche, type Objet,
} from './fiche';
import { evalRoll, pick, type Jet, type RollMode } from './rules';

export interface Attaque { nom: string; degats: string; aa?: boolean }
export type GenrePnj = 'pnj' | 'menace';

/** PNJ ou menace, avec son état du moment. Combat, Instinct et attaque sont absents quand le livre ne les donne pas. */
export interface Pnj {
  id: string; nom: string; genre: GenrePnj; court: string; lieu?: string;
  /** Pour le Warden seul. */
  notes?: string[];
  combat?: number; instinct?: number; attaque?: Attaque;
  pv: number; pvMax: number; blessures: number; blessuresMax: number; pa: number; paMax: number;
  /** Modèle du scénario d'où viennent ses signes particuliers. */
  modele?: string;
  signe?: string;
}
/** Signe particulier, tiré au d100 : la première ligne dont `max` atteint le dé. */
export interface Signe { max: number; texte: string; pa?: number; attaque?: Attaque }
export interface Modele extends Pnj { signes: Signe[] }

/** Objet du scénario : `ref` renvoie au catalogue (toutes ses règles suivent), sinon `nom`. */
export interface Piece {
  id: string; ref?: string; nom?: string;
  /** Nom neutre donné au PJ tant que le vrai nom n'est pas révélé. */
  vu?: string;
  /** Texte vert : pour le Warden seul. */
  note?: string;
  /** Précision visible du PJ (« x2 »). */
  detail?: string;
  munitions?: number; degats?: string; pa?: number;
}
export interface LieuMateriel { lieu: string; dotation?: boolean; pieces: Piece[] }
export interface Chapitre { id: string; titre: string; lieu: string; pnj: Pnj[]; materiel: LieuMateriel[] }
export interface Scenario {
  scenario: string; chapitres: Chapitre[]; modeles: Modele[];
  /** Par objet, les identifiants des PJ qui l'ont reçu. */
  donnes: Record<string, string[]>;
  /** Objets dont le vrai nom, puis le texte vert, ont été donnés. */
  reveles: string[]; notes: string[];
}

/** Lieu qui reçoit les objets créés par le Warden (titre traduit à l'affichage). */
export const LIEU_AJOUTS = '';
/** Sans fichier chargé : un seul chapitre sans titre, pour les fiches et objets créés à la main. */
export const scenarioVide = (): Scenario => ({
  scenario: '', chapitres: [{ id: 'libre', titre: '', lieu: '', pnj: [], materiel: [] }], modeles: [], donnes: {}, reveles: [], notes: [],
});
export const compter = (s: Scenario) => ({
  c: s.chapitres.length,
  p: s.chapitres.reduce((n, c) => n + c.pnj.length, 0),
  o: s.chapitres.reduce((n, c) => n + c.materiel.reduce((m, x) => m + x.pieces.length, 0), 0),
});

// ---------- Fichier chargé par le Warden ----------

type Brut = Record<string, unknown>;
const estObjet = (x: unknown): x is Brut => typeof x === 'object' && x !== null && !Array.isArray(x);
const estTexte = (x: unknown, max: number): x is string => typeof x === 'string' && !!x.trim() && x.length <= max;
const estEntier = (x: unknown, min: number, max: number) => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;
const formuleOk = (x: unknown) => estTexte(x, 20) && !!lancerDegats(x, 0);

/** Refuse un fichier : le message dit où est le problème. */
class Refus extends Error {}
const exiger = (ok: boolean, ou: string, quoi: string) => { if (!ok) throw new Refus(`${ou} : ${quoi}.`); };

function lireAttaque(x: unknown, ou: string): Attaque {
  exiger(estObjet(x) && estTexte(x.nom, 40) && formuleOk(x.degats), ou, '« attaque » doit avoir un « nom » et des « degats » (ex. 2d10)');
  const a = x as Brut;
  return { nom: a.nom as string, degats: a.degats as string, ...(a.aa === true ? { aa: true } : {}) };
}

function lirePnj(x: unknown, ou0: string): Pnj {
  exiger(estObjet(x), ou0, 'fiche attendue');
  const o = x as Brut;
  exiger(estTexte(o.nom, 60), ou0, '« nom » manquant ou trop long');
  const ou = `${ou0} (${o.nom})`;
  exiger(estTexte(o.id, 40), ou, '« id » manquant');
  exiger(o.genre === 'pnj' || o.genre === 'menace', ou, '« genre » doit être pnj ou menace');
  exiger(estEntier(o.pv, 1, 999) && estEntier(o.blessures, 1, 20) && estEntier(o.pa, 0, 999), ou, '« pv », « blessures » et « pa » attendus');
  for (const k of ['combat', 'instinct']) exiger(o[k] === undefined || estEntier(o[k], 0, 99), ou, `« ${k} » doit aller de 0 à 99`);
  exiger(o.notes === undefined || (Array.isArray(o.notes) && o.notes.every((n) => estTexte(n, 500))), ou, '« notes » doit être une liste de textes');
  return {
    id: o.id as string, nom: o.nom as string, genre: o.genre as GenrePnj, court: typeof o.court === 'string' ? o.court : '',
    ...(estTexte(o.lieu, 60) ? { lieu: o.lieu } : {}), ...(o.notes ? { notes: o.notes as string[] } : {}),
    ...(o.combat !== undefined ? { combat: o.combat as number } : {}), ...(o.instinct !== undefined ? { instinct: o.instinct as number } : {}),
    ...(o.attaque !== undefined ? { attaque: lireAttaque(o.attaque, ou) } : {}),
    pv: o.pv as number, pvMax: o.pv as number, blessures: 0, blessuresMax: o.blessures as number, pa: o.pa as number, paMax: o.pa as number,
    ...(estTexte(o.modele, 40) ? { modele: o.modele } : {}),
  };
}

function lireModele(x: unknown, ou: string): Modele {
  const p = lirePnj(x, ou);
  const signes = (x as Brut).signes ?? [];
  exiger(Array.isArray(signes), ou, '« signes » doit être une liste');
  let avant = -1;
  const lus = (signes as unknown[]).map((s, i): Signe => {
    const ici = `${ou}, signe ${i + 1}`;
    exiger(estObjet(s) && estTexte(s.texte, 300) && estEntier(s.max, avant + 1, 99), ici, '« texte » et « max » croissant attendus');
    const o = s as Brut;
    exiger(o.pa === undefined || estEntier(o.pa, 0, 999), ici, '« pa » invalide');
    avant = o.max as number;
    return { max: avant, texte: o.texte as string, ...(o.pa !== undefined ? { pa: o.pa as number } : {}), ...(o.attaque !== undefined ? { attaque: lireAttaque(o.attaque, ici) } : {}) };
  });
  exiger(!lus.length || avant === 99, ou, 'le dernier signe doit avoir « max » 99');
  return { ...p, signes: lus };
}

const lignesCatalogue = (c: Catalogue | null | undefined): Ligne[] => (c ? [...c.armes, ...c.armures, ...c.objets] : []);

function lirePiece(x: unknown, ou0: string, cat: Catalogue | null): Piece {
  exiger(estObjet(x) && estTexte(x.id, 40), ou0, '« id » manquant');
  const o = x as Brut;
  const ou = `${ou0} (${o.nom ?? o.ref ?? o.id})`;
  exiger(estTexte(o.nom, 40) || estTexte(o.ref, 40), ou, 'il faut un « nom » (40 lettres au plus) ou une « ref » du catalogue');
  if (o.ref !== undefined) {
    exiger(!!cat, ou, 'importe d’abord le catalogue d’équipement');
    exiger(lignesCatalogue(cat).some((l) => l.id === o.ref), ou, `« ${o.ref} » n’est pas dans le catalogue d’équipement`);
    // L'objet du catalogue arrive avec son nom et sa référence : un nom neutre serait trahi.
    exiger(o.vu === undefined, ou, 'un objet du catalogue ne peut pas avoir de nom neutre « vu »');
  }
  for (const [k, max] of [['vu', 40], ['detail', 20], ['note', 300]] as const) exiger(o[k] === undefined || estTexte(o[k], max), ou, `« ${k} » : un texte de ${max} lettres au plus`);
  exiger(o.degats === undefined || formuleOk(o.degats), ou, '« degats » illisibles (ex. 2d10)');
  exiger(o.munitions === undefined || estEntier(o.munitions, 0, 999), ou, '« munitions » invalides');
  exiger(o.pa === undefined || estEntier(o.pa, 0, 99), ou, '« pa » invalide');
  return Object.fromEntries(['id', 'ref', 'nom', 'vu', 'note', 'detail', 'munitions', 'degats', 'pa'].filter((k) => o[k] !== undefined).map((k) => [k, o[k]])) as unknown as Piece;
}

/** Vérifie un fichier de scénario. Renvoie le scénario prêt à jouer, ou un message qui dit où est l'erreur. */
export function validerScenario(x: unknown, cat: Catalogue | null): Scenario | string {
  try {
    exiger(estObjet(x) && estTexte(x.scenario, 80), 'Fichier', '« scenario » (le titre) manquant');
    const o = x as Brut;
    exiger(Array.isArray(o.chapitres) && o.chapitres.length >= 1 && o.chapitres.length <= 20, 'Fichier', '« chapitres » : de 1 à 20 chapitres attendus');
    exiger(o.modeles === undefined || Array.isArray(o.modeles), 'Fichier', '« modeles » doit être une liste');
    const modeles = ((o.modeles ?? []) as unknown[]).map((m, i) => lireModele(m, `Modèle ${i + 1}`));
    const ids = new Set<string>();
    const unique = (id: string, ou: string) => { exiger(!ids.has(id), ou, `identifiant « ${id} » en double`); ids.add(id); };
    const chapitres = (o.chapitres as unknown[]).map((c, i): Chapitre => {
      const ou = `Chapitre ${i + 1}`;
      exiger(estObjet(c) && estTexte(c.id, 40) && estTexte(c.titre, 80), ou, '« id » et « titre » attendus');
      const y = c as Brut;
      unique(y.id as string, ou);
      exiger(Array.isArray(y.pnj ?? []) && Array.isArray(y.materiel ?? []), ou, '« pnj » et « materiel » doivent être des listes');
      return {
        id: y.id as string, titre: y.titre as string, lieu: typeof y.lieu === 'string' ? y.lieu : '',
        pnj: ((y.pnj ?? []) as unknown[]).map((p, j) => {
          const r = lirePnj(p, `${ou}, PNJ ${j + 1}`);
          unique(r.id, `${ou}, ${r.nom}`);
          exiger(!r.modele || modeles.some((m) => m.id === r.modele), `${ou}, ${r.nom}`, `modèle « ${r.modele} » inconnu`);
          return r;
        }),
        materiel: ((y.materiel ?? []) as unknown[]).map((m, j) => {
          const ici = `${ou}, matériel ${j + 1}`;
          exiger(estObjet(m) && estTexte(m.lieu, 60) && Array.isArray(m.pieces), ici, '« lieu » et « pieces » attendus');
          const z = m as Brut;
          return {
            lieu: z.lieu as string, ...(z.dotation === true ? { dotation: true } : {}),
            pieces: (z.pieces as unknown[]).map((p, k) => { const r = lirePiece(p, `${ou}, ${z.lieu}, objet ${k + 1}`, cat); unique(r.id, ici); return r; }),
          };
        }),
      };
    });
    return { scenario: o.scenario as string, chapitres, modeles, donnes: {}, reveles: [], notes: [] };
  } catch (e) {
    if (e instanceof Refus) return e.message;
    throw e;
  }
}

// ---------- Changer le scénario ----------

export const trouverPnj = (s: Scenario, id: string): Pnj | undefined => s.chapitres.flatMap((c) => c.pnj).find((p) => p.id === id);
export const trouverPiece = (s: Scenario, id: string): Piece | undefined => s.chapitres.flatMap((c) => c.materiel.flatMap((m) => m.pieces)).find((p) => p.id === id);
const chaque = (s: Scenario, f: (c: Chapitre) => Chapitre): Scenario => ({ ...s, chapitres: s.chapitres.map(f) });

/** Change une fiche ; `null` la supprime. */
export const changerPnj = (s: Scenario, id: string, f: (p: Pnj) => Pnj | null): Scenario =>
  chaque(s, (c) => ({ ...c, pnj: c.pnj.flatMap((p) => (p.id === id ? f(p) ?? [] : p)) }));
export const ajouterPnj = (s: Scenario, chapitre: string, p: Pnj): Scenario =>
  chaque(s, (c) => (c.id === chapitre ? { ...c, pnj: [...c.pnj, p] } : c));
/** Ajoute un objet créé par le Warden, en tête du chapitre. */
export const ajouterPiece = (s: Scenario, chapitre: string, p: Piece): Scenario => chaque(s, (c) => {
  if (c.id !== chapitre) return c;
  const ajouts = c.materiel.find((m) => m.lieu === LIEU_AJOUTS);
  return { ...c, materiel: [{ lieu: LIEU_AJOUTS, pieces: [p, ...(ajouts?.pieces ?? [])] }, ...c.materiel.filter((m) => m !== ajouts)] };
});
export const retirerPiece = (s: Scenario, id: string): Scenario => ({
  ...chaque(s, (c) => ({
    ...c, materiel: c.materiel.map((m) => ({ ...m, pieces: m.pieces.filter((p) => p.id !== id) })).filter((m) => m.lieu !== LIEU_AJOUTS || m.pieces.length),
  })),
  donnes: Object.fromEntries(Object.entries(s.donnes).filter(([k]) => k !== id)),
});

// ---------- PNJ et menaces : dégâts, signes, jets ----------

export const horsCombat = (p: Pnj): boolean => p.blessures >= p.blessuresMax;

/** Retire des PV sans armure : à 0, une blessure et les PV repartent du maximum moins le reste. */
export function perdrePnj(p: Pnj, n: number): Pnj {
  let { pv, blessures } = p;
  if (n <= 0 || horsCombat(p)) return p;
  pv -= n;
  while (pv <= 0 && blessures < p.blessuresMax) { blessures += 1; if (blessures < p.blessuresMax) pv += p.pvMax; }
  return { ...p, pv: blessures >= p.blessuresMax ? 0 : pv, blessures };
}
/** Un coup reçu, armure comptée comme pour un PJ ; `null` si l'armure arrête tout. */
export function coupPnj(p: Pnj, degats: number, aa = false): Pnj | null {
  if (degats <= 0 || (!aa && degats < p.pa)) return null;
  return { ...perdrePnj(p, aa ? degats : degats - p.pa), pa: 0 };
}
/** +1 PV ; un PNJ hors de combat se relève avec une blessure de moins. */
export const soignerPnj = (p: Pnj): Pnj => ({ ...p, blessures: horsCombat(p) ? p.blessuresMax - 1 : p.blessures, pv: Math.min(p.pvMax, p.pv + 1) });
export const remettreEnForme = (p: Pnj): Pnj => ({ ...p, pv: p.pvMax, blessures: 0, pa: p.paMax });

/** Tire un signe particulier dans la table du modèle et applique ses effets. Une armure déjà détruite le reste. */
export function tirerSigne(p: Pnj, m: Modele, de: () => number = d100): Pnj {
  const n = de();
  const s = m.signes.find((x) => n <= x.max);
  if (!s) return p;
  const paMax = s.pa ?? m.paMax;
  const attaque = s.attaque ?? m.attaque;
  const { attaque: _, ...reste } = p;
  return { ...reste, signe: s.texte, paMax, pa: p.pa < p.paMax ? 0 : paMax, ...(attaque ? { attaque } : {}) };
}
/** Nouvelle menace d'après un modèle, numérotée dans son chapitre, avec un signe tiré. */
export function depuisModele(m: Modele, chapitre: Chapitre, id: string, de: () => number = d100): Pnj {
  const { signes: _, ...base } = m;
  const pareils = chapitre.pnj.filter((p) => p.nom.startsWith(`${m.nom} `)).map((p) => Number(p.nom.slice(m.nom.length + 1)) || 0);
  return tirerSigne({ ...base, id, modele: m.id, nom: `${m.nom} ${Math.max(0, ...pareils) + 1}` }, m, de);
}

export type CaracPnj = 'combat' | 'instinct';
const jetVide = { bonus: 0, panique: false };
/** Jet de Combat ou d'Instinct : jamais enregistré, donc visible du Warden seul, et sans stress. */
export function jetPnj(p: Pnj, cle: CaracPnj, mode: RollMode, de: () => number = d100, maintenant = Date.now()): Jet {
  const cible = p[cle] ?? 0;
  const des = mode === 'normal' ? [de()] : [de(), de()];
  const r = des.map((n) => evalRoll(n, cible)).reduce((a, b) => pick(a, b, mode));
  return { ...jetVide, type: 'carac', nom: cle, valeur: cible, cible, mode, des, n: r.n, ok: r.ok, crit: r.crit, heure: maintenant };
}
export function degatsPnj(p: Pnj, de: (faces: number) => number = d, maintenant = Date.now()): Jet | null {
  const r = p.attaque ? lancerDegats(p.attaque.degats, 0, de) : null;
  return r && { ...jetVide, type: 'degats', nom: p.attaque!.nom, arme: p.attaque!.nom, formule: p.attaque!.degats, valeur: r.total, cible: 0, mode: 'normal', des: r.des, n: r.total, ok: true, crit: false, heure: maintenant };
}

// ---------- Donner et révéler le matériel ----------

/** Vrai nom d'un objet, pour le Warden. */
export const nomPiece = (p: Piece, cat: Catalogue | null | undefined, l: 'fr' | 'en' = 'fr'): string =>
  p.nom ?? lignesCatalogue(cat).find((x) => x.id === p.ref)?.nom[l] ?? p.ref ?? '?';

/** L'objet tel qu'il arrive sur la fiche : nom neutre s'il n'est pas révélé, jamais le texte vert. */
function convertir(p: Piece, cat: Catalogue | null, revele: boolean): { armes?: Arme; armures?: Armure; materiel?: Objet } {
  const a = cat?.armes.find((x) => x.id === p.ref);
  if (a) { const arme = armeDuCatalogue(a, 'fr'); return { armes: p.munitions === undefined ? arme : { ...arme, munitions: Math.min(p.munitions, arme.max) } }; }
  const r = cat?.armures.find((x) => x.id === p.ref);
  if (r) return { armures: armureDuCatalogue(r, 'fr') };
  const o = cat?.objets.find((x) => x.id === p.ref);
  if (o) { const objet = objetDuCatalogue(o, 'fr'); return { materiel: p.detail ? { ...objet, detail: p.detail } : objet }; }
  const nom = revele ? nomPiece(p, cat) : p.vu ?? nomPiece(p, cat);
  // `ref` neutre : c'est lui qui retrouve l'objet au moment de révéler son nom.
  if (p.degats) return { armes: { nom, degats: p.degats, competence: '', munitions: p.munitions ?? 0, max: p.munitions ?? 0, ref: p.id } };
  if (p.pa) return { armures: { nom, pa: p.pa, rd: 0, lourde: false, o2: '', special: '', porte: false, detruite: false, ref: p.id } };
  return { materiel: { nom, detail: p.detail ?? '', ref: p.id } };
}

type FicheMateriel = Pick<Fiche, 'armes' | 'armures' | 'materiel' | 'recu'>;
/** Ajoute des objets à une fiche. `refuses` : ceux qui n'ont plus de place. */
export function donnerPieces(f: FicheMateriel, pieces: Piece[], cat: Catalogue | null, reveles: string[]): { modif: FicheMateriel; refuses: Piece[] } {
  const modif: FicheMateriel = { armes: [...f.armes], armures: [...f.armures], materiel: [...f.materiel], recu: [...f.recu] };
  const refuses = pieces.filter((p) => {
    const x = convertir(p, cat, reveles.includes(p.id));
    if (x.armes ? modif.armes.length >= ARMES_MAX : x.armures ? modif.armures.length >= ARMURES_MAX : modif.materiel.length >= OBJETS_MAX) return true;
    if (x.armes) modif.armes.push(x.armes);
    if (x.armures) modif.armures.push(x.armures);
    if (x.materiel) modif.materiel.push(x.materiel);
    modif.recu.push((x.armes ?? x.armures ?? x.materiel)!.nom);
    return false;
  });
  modif.recu = modif.recu.slice(-RECU_MAX);
  return { modif, refuses };
}
export const noterDon = (s: Scenario, pieceId: string, persoId: string): Scenario =>
  ({ ...s, donnes: { ...s.donnes, [pieceId]: [...new Set([...(s.donnes[pieceId] ?? []), persoId])] } });

/** Les PJ ont compris : le vrai nom arrive sur la fiche ; avec le texte vert, il s'ajoute au journal. */
export function revelerPiece(
  f: FicheMateriel & Pick<Fiche, 'journal'>, p: Piece, cat: Catalogue | null, avecNote: boolean, dejaRevele: boolean, maintenant = Date.now(),
): FicheMateriel & Pick<Fiche, 'journal'> {
  const nom = nomPiece(p, cat);
  const renommer = <T extends { nom: string; ref?: string }>(x: T): T => (p.vu && x.ref === p.id ? { ...x, nom } : x);
  const note = avecNote && p.note ? p.note : '';
  return {
    armes: f.armes.map(renommer), armures: f.armures.map(renommer), materiel: f.materiel.map(renommer),
    journal: note ? ajouterNote(f.journal, `${nom} : ${note}`, maintenant) : f.journal,
    recu: [...f.recu, `${p.vu && !dejaRevele ? `${p.vu} = ` : ''}${nom}${note ? ` (${note})` : ''}`].slice(-RECU_MAX),
  };
}
export const noterRevelation = (s: Scenario, pieceId: string, avecNote: boolean): Scenario => ({
  ...s, reveles: [...new Set([...s.reveles, pieceId])], notes: avecNote ? [...new Set([...s.notes, pieceId])] : s.notes,
});
