// Fiche d'un PJ (capacité « fiche-personnage »). Sans Miro ni Firebase.
// Vocabulaire : gestion_projet/glossaire.md. Règles : Player's Survival Guide 1E.
import type { Etat } from './portraits';
import type { Jet } from './rules';
import { competence, nettoyerCompetences } from './competences';

export const STRESS_MIN = 2;
export const STRESS_MAX = 20;
/** Nombre de jets gardés dans l'historique. */
export const HISTORIQUE_MAX = 10;

export const STATS = [
  ['force', 'Force'],
  ['vitesse', 'Vitesse'],
  ['intellect', 'Intellect'],
  ['combat', 'Combat'],
] as const;

export const SAUVEGARDES = [
  ['mental', 'Santé mentale'],
  ['peur', 'Peur'],
  ['corps', 'Corps'],
] as const;

export type StatCle = (typeof STATS)[number][0];
export type SauvegardeCle = (typeof SAUVEGARDES)[number][0];
export type CaracCle = StatCle | SauvegardeCle;

/** Les 4 classes du livre et leur réponse au trauma (création, étape 6). */
export const CLASSES = {
  marine: { nom: 'Marine', trauma: 'Quand tu paniques, chaque allié proche doit faire une sauvegarde de Peur.' },
  androide: { nom: 'Androïde', trauma: 'Les sauvegardes de Peur des alliés proches se font avec désavantage.' },
  scientifique: { nom: 'Scientifique', trauma: 'Quand tu rates une sauvegarde de Santé mentale, chaque allié proche gagne 1 stress.' },
  teamster: { nom: 'Teamster', trauma: "Une fois par session, tu peux prendre l'avantage sur un jet de panique." },
} as const;
export type ClasseCle = keyof typeof CLASSES;

/** Un texte dans les deux langues de l'interface. */
export interface Texte2 { fr: string; en: string }
/**
 * Traductions d'un élément venu des tables du livre (lot de départ) : par champ, le texte en français et en anglais.
 * À l'affichage, un champ que le joueur n'a pas modifié suit le bouton FR / EN (recette catalogue-equipement).
 */
export type Trad = Partial<Record<'nom' | 'detail' | 'special', Texte2>>;

/** Portée d'une arme (livre p. 10) ; '' si non précisée. */
export const PORTEES = ['adjacent', 'proche', 'longue', 'extreme'] as const;
export type Portee = (typeof PORTEES)[number] | '';

/** Arme du matériel, saisie à la main ou pré-remplie depuis le catalogue (capacité « equipement »). */
export interface Arme {
  nom: string;
  /** Dégâts, tels quels : « 2d10 », « 1d10+2 ». */
  degats: string;
  /** Compétence qui s'ajoute à l'attaque (id), '' si aucune. */
  competence: string;
  /** Munitions restantes et chargeur plein ; max 0 = arme sans munitions. */
  munitions: number;
  max: number;
  portee?: Portee;
  /** Colonne de la table des blessures : « Balle », « Hémorragie [+] »… */
  blessure?: string;
  special?: string;
  /** Anti-armure : ignore et détruit l'armure (livre p. 28). */
  aa?: boolean;
  /** Identifiant de la ligne du catalogue d'où vient l'arme. */
  ref?: string;
  trad?: Trad;
}

/** Armure du matériel. Cochée « portée », elle s'affiche sous les armes de la fiche. */
export interface Armure {
  nom: string;
  /** Points d'armure. */
  pa: number;
  /** Réduction de dégâts (armure de combat avancée : 3). */
  rd: number;
  /** Armure lourde : jets de Vitesse avec désavantage. */
  lourde: boolean;
  /** Réserve d'oxygène, telle quelle : « 12 h ». */
  o2: string;
  special: string;
  porte: boolean;
  /** Détruite quand un coup fait autant de dégâts que ses PA, ou par une arme anti-armure. */
  detruite: boolean;
  ref?: string;
  trad?: Trad;
}

/** Objet du matériel : nom et petite précision (« x3 »). */
export interface Objet { nom: string; detail: string; ref?: string; trad?: Trad }

/** Note du journal, datée. */
export interface Note { texte: string; heure: number }

export const ARMES_MAX = 12;
export const OBJETS_MAX = 40;
export const NOTES_MAX = 60;
export const ARMURES_MAX = 6;
export const TEXTE_MAX = 300;
export const RECU_MAX = 20;
export const CREDITS_MAX = 9999999;

export interface Fiche {
  nom: string;
  /** Initiale du joueur qui tient ce PJ (« M »). */
  initiale: string;
  /** Identifiant de la mission, '' si le PJ est libre. */
  mission: string;
  /** Identifiant du joueur (badge), '' si le PJ a été créé sans badge. */
  joueur: string;
  /** Identifiant du visage dans le catalogue, par ex. `sc-f-01`. */
  visage: string;
  etat: Etat;
  stress: number;
  /** Plancher du stress : 2 au départ, monte avec certains effets de panique. */
  stressMin: number;
  /** Séquelles données par la table de panique, retirées une fois soignées. */
  conditions: string[];
  /** Mot de sécurité choisi par le joueur : le taper sort le PJ de la panique. */
  motSecurite: string;
  /** '' tant que la classe n'est pas choisie. */
  classe: ClasseCle | '';
  highScore: number;
  titre: string;
  prenom: string;
  credits: number;
  /** Ids des compétences acquises (src/core/competences.ts). */
  competences: string[];
  armes: Arme[];
  armures: Armure[];
  materiel: Objet[];
  trinket: string;
  patch: string;
  /** Trinket et patch tirés dans les tables : leur texte dans les deux langues. */
  trad?: Partial<Record<'trinket' | 'patch', Texte2>>;
  /** Du plus récent au plus ancien. */
  journal: Note[];
  stats: Record<StatCle, number>;
  sauvegardes: Record<SauvegardeCle, number>;
  pv: number;
  pvMax: number;
  blessures: number;
  blessuresMax: number;
  /** PV perdus à chaque round, 0 si le PJ ne saigne pas (capacité « blessures »). */
  saignement: number;
  /** Blessures gagnées mais pas encore tirées dans la table. */
  aTirer: number;
  /** Matériel tout juste donné par le Warden, jusqu'à ce que le joueur touche OK (capacité « scenario »). */
  recu: string[];
  /** Les derniers jets, du plus récent au plus ancien. */
  jets: Jet[];
  /** PJ supprimé par son joueur : la fiche reste dans la base, invisible partout (proposition supprimer-pj). */
  supprime: boolean;
  /** Heure de la mort du PJ (ms), 0 s'il est vivant : fiche en lecture seule, mémorial dans les listes. */
  mort: number;
  /** Date de la mort saisie par le joueur (date du jeu), conditions et derniers mots (proposition derniers-mots). */
  mortDate: string;
  mortConditions: string;
  derniersMots: string;
  /** Points de stress au-delà de 20, que le joueur doit encore retirer à une stat ou sauvegarde. */
  stressEnTrop: number;
  /** Stat ou sauvegarde proposée pour retirer ces points (celle du jet raté). */
  stressEnTropSur?: CaracCle;
}

export const libelleCarac = (cle: CaracCle): string =>
  [...STATS, ...SAUVEGARDES].find(([k]) => k === cle)![1];

export const estStat = (cle: CaracCle): cle is StatCle => STATS.some(([k]) => k === cle);

export const borner = (v: unknown, min: number, max: number): number => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;
};

const texte = (v: unknown, max = 40): string => (typeof v === 'string' ? v.slice(0, max) : '');

const ref = (v: unknown) => (typeof v === 'string' && v ? { ref: v.slice(0, 40) } : {});

/** Traductions relues et bornées : seulement les champs prévus, des textes courts. */
function lireTrad<K extends string>(v: unknown, cles: readonly K[], max = 120): Partial<Record<K, Texte2>> | undefined {
  if (typeof v !== 'object' || v === null) return undefined;
  const o = v as Record<string, Partial<Texte2>>;
  const r: Partial<Record<K, Texte2>> = {};
  for (const k of cles) {
    const t = o[k];
    if (t && typeof t.fr === 'string' && typeof t.en === 'string') r[k] = { fr: t.fr.slice(0, max), en: t.en.slice(0, max) };
  }
  return Object.keys(r).length ? r : undefined;
}
const CHAMPS_TRAD = ['nom', 'detail', 'special'] as const;
const trad = (v: unknown) => { const t = lireTrad(v, CHAMPS_TRAD); return t ? { trad: t } : {}; };

const lireArme = (a: Partial<Arme>): Arme => {
  const max = borner(a.max ?? 0, 0, 999);
  return {
    nom: texte(a.nom), degats: texte(a.degats, 20),
    competence: typeof a.competence === 'string' && competence(a.competence) ? a.competence : '',
    munitions: borner(a.munitions ?? max, 0, max), max,
    portee: (PORTEES as readonly string[]).includes(a.portee ?? '') ? a.portee : '',
    blessure: texte(a.blessure, 40), special: texte(a.special, 120), aa: a.aa === true, ...ref(a.ref), ...trad(a.trad),
  };
};

const lireArmure = (a: Partial<Armure>): Armure => ({
  nom: texte(a.nom), pa: borner(a.pa ?? 0, 0, 99), rd: borner(a.rd ?? 0, 0, 99), lourde: a.lourde === true,
  o2: texte(a.o2, 20), special: texte(a.special, 120), porte: a.porte === true, detruite: a.detruite === true, ...ref(a.ref), ...trad(a.trad),
});

const lireObjet = (o: Partial<Objet>): Objet => ({ nom: texte(o.nom), detail: texte(o.detail, 20), ...ref(o.ref), ...trad(o.trad) });

/** « Armure de combat (PA 7) » ou précision « PA 7 » : points d'armure d'un ancien objet, sinon null. */
export const paDansLeTexte = (o: Pick<Objet, 'nom' | 'detail'>): number | null => {
  const m = /\b(?:PA|AP)\s*(\d+)/i.exec(`${o.nom} ${o.detail}`);
  return m ? Number(m[1]) : null;
};

/**
 * Matériel et armures d'une fiche. Avant le catalogue, une armure était un objet « PA n » :
 * une fiche sans liste d'armures voit ces objets devenir des armures portées.
 */
function lireEquipement(d: Partial<Fiche>): Pick<Fiche, 'materiel' | 'armures'> {
  const materiel = liste<Objet>(d.materiel, OBJETS_MAX, lireObjet, (o) => !!o.nom);
  if (Array.isArray(d.armures)) return { materiel, armures: liste<Armure>(d.armures, ARMURES_MAX, lireArmure, (a) => !!a.nom) };
  const armures: Armure[] = [];
  const reste = materiel.filter((o) => {
    const pa = paDansLeTexte(o);
    if (pa === null || armures.length >= ARMURES_MAX) return true;
    const special = o.detail.replace(/\bPA\s*\d+\s*(·\s*)?/i, '').trim();
    armures.push(lireArmure({ nom: o.nom.replace(/\s*\(PA\s*\d+\)\s*/i, '').trim(), pa, special, porte: true }));
    return false;
  });
  return { materiel: reste, armures };
}

const liste = <T>(v: unknown, n: number, lire: (x: Partial<T>) => T, garder: (x: T) => boolean): T[] =>
  (Array.isArray(v) ? v : []).filter((x) => typeof x === 'object' && x !== null).map((x) => lire(x as Partial<T>)).filter(garder).slice(0, n);

/** Complète et borne une fiche lue dans la base : une ancienne fiche reçoit des valeurs par défaut. */
export function normaliserFiche(d: Partial<Fiche> & Pick<Fiche, 'nom' | 'visage'>): Fiche {
  const stats = d.stats ?? ({} as Partial<Record<StatCle, number>>);
  const sauv = d.sauvegardes ?? ({} as Partial<Record<SauvegardeCle, number>>);
  const pvMax = borner(d.pvMax ?? 0, 0, 99);
  const blessuresMax = borner(d.blessuresMax ?? 2, 0, 9);
  const stressMin = borner(d.stressMin ?? STRESS_MIN, STRESS_MIN, STRESS_MAX);
  return {
    nom: d.nom,
    initiale: typeof d.initiale === 'string' ? d.initiale : '',
    mission: typeof d.mission === 'string' ? d.mission : '',
    joueur: typeof d.joueur === 'string' ? d.joueur : '',
    visage: d.visage,
    etat: d.etat ?? 'normal',
    stress: borner(d.stress ?? stressMin, stressMin, STRESS_MAX),
    stressMin,
    conditions: Array.isArray(d.conditions) ? d.conditions.filter((c) => typeof c === 'string') : [],
    motSecurite: typeof d.motSecurite === 'string' ? d.motSecurite : '',
    classe: d.classe && d.classe in CLASSES ? d.classe : '',
    highScore: borner(d.highScore ?? 0, 0, 999),
    titre: texte(d.titre),
    prenom: texte(d.prenom),
    credits: borner(d.credits ?? 0, 0, CREDITS_MAX),
    competences: nettoyerCompetences(d.competences),
    armes: liste<Arme>(d.armes, ARMES_MAX, lireArme, (a) => !!a.nom),
    ...lireEquipement(d),
    trinket: texte(d.trinket, 80),
    patch: texte(d.patch, 80),
    ...((t) => (t ? { trad: t } : {}))(lireTrad(d.trad, ['trinket', 'patch'] as const, 80)),
    journal: liste<Note>(d.journal, NOTES_MAX, (n) => ({ texte: texte(n.texte, TEXTE_MAX), heure: borner(n.heure ?? 0, 0, 9e15) }), (n) => !!n.texte),
    stats: Object.fromEntries(STATS.map(([k]) => [k, borner(stats[k] ?? 0, 0, 99)])) as Fiche['stats'],
    sauvegardes: Object.fromEntries(SAUVEGARDES.map(([k]) => [k, borner(sauv[k] ?? 0, 0, 99)])) as Fiche['sauvegardes'],
    pv: borner(d.pv ?? pvMax, 0, pvMax),
    pvMax,
    blessures: borner(d.blessures ?? 0, 0, blessuresMax),
    blessuresMax,
    saignement: borner(d.saignement ?? 0, 0, 99),
    aTirer: borner(d.aTirer ?? 0, 0, borner(d.blessures ?? 0, 0, blessuresMax)),
    recu: (Array.isArray(d.recu) ? d.recu : []).filter((x) => typeof x === 'string').slice(0, RECU_MAX),
    jets: (d.jets ?? []).slice(0, HISTORIQUE_MAX),
    stressEnTrop: borner(d.stressEnTrop ?? 0, 0, 99),
    supprime: d.supprime === true,
    mort: borner(d.mort ?? 0, 0, 9e15),
    mortDate: texte(d.mortDate, 40),
    mortConditions: texte(d.mortConditions, 120),
    derniersMots: texte(d.derniersMots, 120),
    ...(d.stressEnTropSur ? { stressEnTropSur: d.stressEnTropSur } : {}),
  };
}

/** Fiche d'un nouveau PJ, à la fin de la création. */
export const nouvelleFiche = (
  c: Pick<Fiche, 'nom' | 'initiale' | 'visage' | 'motSecurite' | 'mission' | 'joueur'>, extra: Partial<Fiche> = {},
): Fiche => normaliserFiche({ ...extra, ...c, etat: 'normal', jets: [], highScore: 0 });

/** Armures portées, affichées sous les armes de la fiche. */
export const armuresPortees = (f: Pick<Fiche, 'armures'>): Armure[] => f.armures.filter((a) => a.porte);

/** Ajoute une note en tête du journal (les plus anciennes au-delà de NOTES_MAX sont oubliées). */
export const ajouterNote = (journal: Note[], txt: string, maintenant: number = Date.now()): Note[] => {
  const t = txt.trim().slice(0, TEXTE_MAX);
  return t ? [{ texte: t, heure: maintenant }, ...journal].slice(0, NOTES_MAX) : journal;
};

/** Nouveau stress après une variation, borné entre le stress minimum (2 par défaut) et 20. */
export const stressBorne = (stress: number, delta: number, min: number = STRESS_MIN): number =>
  Math.max(min, Math.min(STRESS_MAX, stress + delta));

/** Le mot tapé correspond-il au mot de sécurité ? Sans tenir compte des majuscules, accents ni espaces autour. */
export const motSecuriteOk = (saisi: string, mot: string): boolean => {
  const n = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  return n(saisi) === n(mot);
};

/** Retire les points de stress en trop à la stat ou sauvegarde choisie par le joueur. */
export function retirerStressEnTrop(f: Fiche, cle: CaracCle): Pick<Fiche, 'stats' | 'sauvegardes' | 'stressEnTrop'> {
  const n = f.stressEnTrop;
  const stats = { ...f.stats }, sauvegardes = { ...f.sauvegardes };
  if (estStat(cle)) stats[cle] = Math.max(0, stats[cle] - n);
  else sauvegardes[cle] = Math.max(0, sauvegardes[cle] - n);
  return { stats, sauvegardes, stressEnTrop: 0 };
}
