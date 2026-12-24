// Règles de jet (capacité « jets »), d'après le Player's Survival Guide 1E, p. 18-20.
import { d, d100 } from './dice';
import { estStat, HISTORIQUE_MAX, libelleCarac, STRESS_MAX, STRESS_MIN, type CaracCle, type Fiche, type StatCle } from './fiche';
import { bonusCompetence, competence as laCompetence } from './competences';

/** Un jet de panique est à faire si le dernier jet (hors dégâts) est un échec critique. */
export const paniqueAFaire = (f: Fiche): boolean => f.jets.find((j) => j.type !== 'degats' && j.type !== 'des' && j.type !== 'blessure')?.panique === true;

export interface RollResult {
  /** Valeur du d100, de 0 à 99. */
  n: number;
  ok: boolean;
  /** Double (00, 11, 22…). */
  crit: boolean;
  /** 3 réussite critique, 2 réussite, 1 échec, 0 échec critique. */
  rank: 0 | 1 | 2 | 3;
}

export type RollMode = 'normal' | 'avantage' | 'desavantage';
export const BONUS = [0, 10, 15, 20] as const;

/**
 * Réussite si le d100 est strictement sous la cible ; 90-99 toujours un échec.
 * Double = critique ; 00 toujours réussite critique, 99 toujours échec critique.
 */
export function evalRoll(n: number, target: number): RollResult {
  const crit = Math.floor(n / 10) === n % 10;
  const ok = n === 0 || (n < 90 && n < target);
  const rank = ok ? (crit ? 3 : 2) : crit ? 0 : 1;
  return { n, ok, crit, rank };
}

/** Avantage : on garde le meilleur des deux jets ; désavantage : le pire. */
export function pick(a: RollResult, b: RollResult, mode: RollMode): RollResult {
  if (mode === 'normal') return a;
  const bBetter = b.rank > a.rank || (b.rank === a.rank && b.n < a.n);
  if (mode === 'avantage') return bBetter ? b : a;
  return bBetter ? a : b;
}

/** Avantage et désavantage cochés ensemble s'annulent. */
export const modeDuJet = (avantage: boolean, desavantage: boolean): RollMode =>
  avantage === desavantage ? 'normal' : avantage ? 'avantage' : 'desavantage';

/** Applique un delta de stress, borné entre le minimum (2 par défaut) et 20. `overflow` = ce qui dépasse 20. */
export function applyStress(stress: number, delta: number, min: number = STRESS_MIN): { stress: number; overflow: number } {
  const want = stress + delta;
  return {
    stress: Math.max(min, Math.min(STRESS_MAX, want)),
    overflow: Math.max(0, want - STRESS_MAX),
  };
}

/** Stress augmenté ou baissé à la main : jamais sous le minimum ; au-delà de 20, le surplus se retire à une stat ou sauvegarde. Baisser reprend d'abord ce surplus (faute de frappe). */
export function modifierStress(f: Pick<Fiche, 'stress' | 'stressMin' | 'stressEnTrop'>, delta: number): Pick<Fiche, 'stress' | 'stressEnTrop'> {
  const s = applyStress(f.stress + f.stressEnTrop, delta, f.stressMin);
  return { stress: s.stress, stressEnTrop: s.overflow };
}

/** Jet de panique : d20, panique si le résultat est inférieur ou égal au stress. */
export const isPanic = (d20: number, stress: number): boolean => d20 <= stress;

/** Un jet de l'historique : stat ou sauvegarde, panique (d20) ou repos. */
export interface Jet {
  /** Absent sur les jets enregistrés avant la proposition B : 'carac'. */
  type?: 'carac' | 'panique' | 'repos' | 'degats' | 'des' | 'blessure';
  /** Stat ou sauvegarde du jet (pire sauvegarde pour le repos) ; absent pour la panique. */
  cle?: CaracCle;
  /** Nom affiché : « Force », « Peur »… */
  nom: string;
  valeur: number;
  bonus: number;
  cible: number;
  mode: RollMode;
  /** Dés tirés (deux avec avantage ou désavantage). */
  des: number[];
  /** Dé retenu. */
  n: number;
  ok: boolean;
  crit: boolean;
  /** Échec critique : jet de panique obligatoire. */
  panique: boolean;
  /** Compétence ajoutée au jet (id). */
  competence?: string;
  /** Nom de l'arme, pour une attaque. */
  arme?: string;
  /** Dégâts : la formule lancée (« 3d10 »). */
  formule?: string;
  /** Effets de panique tirés (jet de panique raté). */
  effets?: string[];
  /** Blessure tirée : sa case dans la table et ce qu'elle a coûté (capacité « blessures »). */
  blessure?: {
    type: 'contondant' | 'hemorragie' | 'balle' | 'feu' | 'carnage'; ligne: number;
    saignement?: number; stress?: number; stressMin?: number; force?: number; corps?: number;
    /** Rounds avant le jet de mort, sans soins. */
    rounds?: number; mortImmediate?: boolean;
  };
  /** Heure du jet (ms depuis 1970). */
  heure: number;
}

/** Source d'un jet en mode console : une stat, une sauvegarde, ou une arme (par sa place dans la liste). */
export type Source = { type: 'carac'; cle: CaracCle } | { type: 'arme'; index: number; cle?: StatCle };

export interface JetPrepare {
  cle: CaracCle;
  nom: string;
  valeur: number;
  /** Compétence retenue (id), '' si aucune ou si le PJ ne l'a pas. */
  competence: string;
  bonus: number;
  cible: number;
  arme?: string;
  /** Place de l'arme dans la liste, pour retirer un coup du chargeur. */
  index?: number;
}

export const valeurCarac = (f: Fiche, cle: CaracCle): number =>
  estStat(cle) ? f.stats[cle as keyof Fiche['stats']] : f.sauvegardes[cle as keyof Fiche['sauvegardes']];

/** Compétence enfoncée d'office quand on touche une arme : la sienne, si le PJ l'a. */
export const competenceDeLArme = (f: Fiche, index: number): string => {
  const c = f.armes[index]?.competence ?? '';
  return c && f.competences.includes(c) ? c : '';
};

/**
 * Calcul affiché par le pupitre : source + bonus de la compétence (seulement si le PJ l'a).
 * Une arme = un jet de Combat, ou de la stat que le joueur a enfoncée. Renvoie null si la source n'existe plus.
 */
export function preparerJet(f: Fiche, source: Source, competence = ''): JetPrepare | null {
  let cle: CaracCle = 'combat', nom: string, arme: string | undefined, index: number | undefined;
  if (source.type === 'arme') {
    const a = f.armes[source.index];
    if (!a) return null;
    arme = a.nom;
    index = source.index;
    // Combat par défaut ; le joueur peut enfoncer une autre stat (recette catalogue-equipement).
    cle = source.cle ?? 'combat';
    nom = `${a.nom} (${libelleCarac(cle)})`;
  } else {
    cle = source.cle;
    nom = libelleCarac(cle);
  }
  const valeur = valeurCarac(f, cle);
  const comp = competence && f.competences.includes(competence) && laCompetence(competence) ? competence : '';
  const bonus = comp ? bonusCompetence(comp) : 0;
  return { cle, nom, valeur, competence: comp, bonus, cible: valeur + bonus, ...(arme ? { arme, index } : {}) };
}

/** Une arme à chargeur vide ne tire pas (« CLIC ») ; une arme sans munitions tire toujours. */
export const chargeurVide = (f: Fiche, index: number): boolean => {
  const a = f.armes[index];
  return !!a && a.max > 0 && a.munitions <= 0;
};

/** Lance le jet préparé par le pupitre. Un tir avec une arme à chargeur retire un coup. */
export function lancerJetPrepare(
  f: Fiche, p: JetPrepare, mode: RollMode, tirer: () => number = d100, maintenant: number = Date.now(),
): Pick<Fiche, 'jets' | 'stress' | 'stressEnTrop'> & { stressEnTropSur?: CaracCle; armes?: Fiche['armes'] } {
  const r = lancerJet(f, p.cle, { mode, bonus: p.bonus, nom: p.nom, competence: p.competence, arme: p.arme }, tirer, maintenant);
  const a = p.index !== undefined ? f.armes[p.index] : undefined;
  if (!a || a.max <= 0) return r;
  return { ...r, armes: f.armes.map((x, k) => (k === p.index ? { ...x, munitions: Math.max(0, x.munitions - 1) } : x)) };
}

/** Lance un jet sur une stat ou une sauvegarde et renvoie les champs de la fiche à mettre à jour. */
export function lancerJet(
  f: Fiche, cle: CaracCle, opts: { mode: RollMode; bonus: number; nom?: string; competence?: string; arme?: string },
  tirer: () => number = d100, maintenant: number = Date.now(),
): Pick<Fiche, 'jets' | 'stress' | 'stressEnTrop'> & { stressEnTropSur?: CaracCle } {
  const valeur = valeurCarac(f, cle);
  const cible = valeur + opts.bonus;
  const des = opts.mode === 'normal' ? [tirer()] : [tirer(), tirer()];
  const r = des.map((n) => evalRoll(n, cible)).reduce((a, b) => pick(a, b, opts.mode));
  const jet: Jet = {
    type: 'carac', cle, nom: opts.nom ?? libelleCarac(cle), valeur, bonus: opts.bonus, cible, mode: opts.mode,
    des, n: r.n, ok: r.ok, crit: r.crit, panique: !r.ok && r.crit, heure: maintenant,
    ...(opts.competence ? { competence: opts.competence } : {}),
    ...(opts.arme ? { arme: opts.arme } : {}),
  };
  const jets = [jet, ...f.jets].slice(0, HISTORIQUE_MAX);
  if (r.ok) return { jets, stress: f.stress, stressEnTrop: f.stressEnTrop };
  const s = applyStress(f.stress, 1, f.stressMin);
  const stressEnTrop = f.stressEnTrop + s.overflow;
  return { jets, stress: s.stress, stressEnTrop, ...(s.overflow ? { stressEnTropSur: cle } : {}) };
}

// ---------- Jet libre (proposition jet-libre, n° 46) ----------
// Barre de dés : d5, d10, d20, d100 ; chaque toucher ajoute un dé. Ni réussite, ni stress, ni panique.

export const FACES_LIBRES = [5, 10, 20, 100] as const;
export type FacesLibres = (typeof FACES_LIBRES)[number];
/** Nombre de dés de chaque sorte dans la main. */
export type Poignee = Partial<Record<FacesLibres, number>>;
export const DES_LIBRES_MAX = 10;

export const nombreDes = (p: Poignee): number => FACES_LIBRES.reduce((n, f) => n + (p[f] ?? 0), 0);

/** Ajoute un dé à la main (10 dés au plus). */
export const ajouterDe = (p: Poignee, faces: FacesLibres): Poignee =>
  nombreDes(p) >= DES_LIBRES_MAX ? p : { ...p, [faces]: (p[faces] ?? 0) + 1 };

/** « 2d10 + 1d5 », dans l'ordre d5, d10, d20, d100. */
export const formulePoignee = (p: Poignee): string =>
  FACES_LIBRES.filter((f) => (p[f] ?? 0) > 0).map((f) => `${p[f]}d${f}`).join(' + ');

/** Lance la main et l'ajoute aux derniers jets (un d10 seul va de 1 à 10, le d100 de 1 à 100). */
export function lancerPoignee(f: Fiche, p: Poignee, de: (faces: number) => number = d, maintenant = Date.now()): Pick<Fiche, 'jets'> | null {
  if (nombreDes(p) === 0) return null;
  const des = FACES_LIBRES.flatMap((faces) => Array.from({ length: Math.min(p[faces] ?? 0, DES_LIBRES_MAX) }, () => de(faces)));
  const total = des.reduce((a, b) => a + b, 0);
  const formule = formulePoignee(p);
  const jet: Jet = {
    type: 'des', nom: formule, formule, valeur: total, bonus: 0, cible: 0, mode: 'normal',
    des, n: total, ok: true, crit: false, panique: false, heure: maintenant,
  };
  return { jets: [jet, ...f.jets].slice(0, HISTORIQUE_MAX) };
}
