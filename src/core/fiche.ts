// Fiche d'un PJ (capacité « fiche-personnage »). Sans Miro ni Firebase.
// Vocabulaire : gestion_projet/glossaire.md. Règles : Player's Survival Guide 1E.
import type { Etat } from './portraits';
import type { Jet } from './rules';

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

export interface Fiche {
  nom: string;
  /** Initiale du joueur qui tient ce PJ (« M »). */
  initiale: string;
  /** Identifiant de l'équipage, '' si le PJ est libre. */
  equipage: string;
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
  stats: Record<StatCle, number>;
  sauvegardes: Record<SauvegardeCle, number>;
  pv: number;
  pvMax: number;
  blessures: number;
  blessuresMax: number;
  /** Les derniers jets, du plus récent au plus ancien. */
  jets: Jet[];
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
    equipage: typeof d.equipage === 'string' ? d.equipage : '',
    joueur: typeof d.joueur === 'string' ? d.joueur : '',
    visage: d.visage,
    etat: d.etat ?? 'normal',
    stress: borner(d.stress ?? stressMin, stressMin, STRESS_MAX),
    stressMin,
    conditions: Array.isArray(d.conditions) ? d.conditions.filter((c) => typeof c === 'string') : [],
    motSecurite: typeof d.motSecurite === 'string' ? d.motSecurite : '',
    classe: d.classe && d.classe in CLASSES ? d.classe : '',
    highScore: borner(d.highScore ?? 0, 0, 999),
    stats: Object.fromEntries(STATS.map(([k]) => [k, borner(stats[k] ?? 0, 0, 99)])) as Fiche['stats'],
    sauvegardes: Object.fromEntries(SAUVEGARDES.map(([k]) => [k, borner(sauv[k] ?? 0, 0, 99)])) as Fiche['sauvegardes'],
    pv: borner(d.pv ?? pvMax, 0, pvMax),
    pvMax,
    blessures: borner(d.blessures ?? 0, 0, blessuresMax),
    blessuresMax,
    jets: (d.jets ?? []).slice(0, HISTORIQUE_MAX),
    stressEnTrop: borner(d.stressEnTrop ?? 0, 0, 99),
    ...(d.stressEnTropSur ? { stressEnTropSur: d.stressEnTropSur } : {}),
  };
}

/** Fiche d'un nouveau PJ, à la fin de la création. */
export const nouvelleFiche = (c: Pick<Fiche, 'nom' | 'initiale' | 'visage' | 'motSecurite' | 'equipage' | 'joueur'>): Fiche =>
  normaliserFiche(c);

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
