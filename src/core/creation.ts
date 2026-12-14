// Création guidée d'un PJ (capacité « creation »), d'après le Player's Survival Guide 1E, p. 4-6.
// Sans Miro ni Firebase. Les textes des tables du livre (lots, trinkets, patchs) ne sont PAS ici :
// le Warden les importe dans Firebase (dépôt public).
import { d } from './dice';
import { COMPETENCES, competence, type Niveau } from './competences';
import { SAUVEGARDES, STATS, type ClasseCle, type Fiche, type SauvegardeCle, type StatCle } from './fiche';

/** Un tirage : les dés lancés et la valeur obtenue. */
export interface Tirage { des: number[]; valeur: number }

const lancer = (n: number, faces: number, de: (f: number) => number) => Array.from({ length: n }, () => de(faces));

/** Stat : 2d10 + 25. */
export const tirerStat = (de: (f: number) => number = d): Tirage => { const des = lancer(2, 10, de); return { des, valeur: des[0] + des[1] + 25 }; };
/** Sauvegarde : 2d10 + 10. */
export const tirerSauvegarde = (de: (f: number) => number = d): Tirage => { const des = lancer(2, 10, de); return { des, valeur: des[0] + des[1] + 10 }; };
/** PV max : 1d10 + 10. */
export const tirerPV = (de: (f: number) => number = d): Tirage => { const des = lancer(1, 10, de); return { des, valeur: des[0] + 10 }; };
/** Crédits : 2d10 × 10. */
export const tirerCredits = (de: (f: number) => number = d): Tirage => { const des = lancer(2, 10, de); return { des, valeur: (des[0] + des[1]) * 10 }; };
/** Lot de départ : 1d10 lu de 0 à 9, comme la table du livre (p. 7). */
export const tirerLot = (de: (f: number) => number = d): Tirage => { const des = lancer(1, 10, de); return { des, valeur: des[0] - 1 }; };
/** Trinket ou patch : 1d100 lu de 00 à 99, comme les tables du livre (p. 8-9). */
export const tirerD100 = (de: (f: number) => number = d): Tirage => { const des = lancer(1, 100, de); return { des, valeur: des[0] - 1 }; };

/** Bornes d'une valeur saisie à la main (dés du joueur). */
export const BORNES = {
  stat: [27, 45], sauvegarde: [12, 30], pv: [11, 20], credits: [20, 200], lot: [0, 9], d100: [0, 99],
} as const;

/** Budget de compétences bonus : [Formées, Experts, Maîtres]. Une classe peut avoir plusieurs combinaisons. */
export type Budget = [number, number, number];

export interface ClasseCreation {
  /** Compétences offertes par la classe. */
  offertes: string[];
  budgets: Budget[];
  blessuresMax: number;
  /** Stat à choisir : 'moins' (Androïde, –10) ou 'plus' (Scientifique, +5). */
  choixStat?: 'moins' | 'plus';
}

export const CLASSES_CREATION: Record<ClasseCle, ClasseCreation> = {
  marine: { offertes: ['entrainement-militaire', 'athletisme'], budgets: [[0, 1, 0], [2, 0, 0]], blessuresMax: 3 },
  androide: { offertes: ['linguistique', 'informatique', 'mathematiques'], budgets: [[0, 1, 0], [2, 0, 0]], blessuresMax: 3, choixStat: 'moins' },
  // 1 Maître, son Expert et sa Formée prérequis, + 1 Formée.
  scientifique: { offertes: [], budgets: [[2, 1, 1]], blessuresMax: 2, choixStat: 'plus' },
  teamster: { offertes: ['equip-industriel', 'gravite-zero'], budgets: [[1, 1, 0]], blessuresMax: 2 },
};

export interface Caracs { stats: Record<StatCle, number>; sauvegardes: Record<SauvegardeCle, number> }

const borne = (v: number) => Math.max(0, Math.min(99, v));

/** Stats et sauvegardes après la classe (livre p. 4). `statChoisie` sert à l'Androïde et au Scientifique. */
export function appliquerClasse(base: Caracs, classe: ClasseCle, statChoisie: StatCle = 'force'): Caracs & { blessuresMax: number } {
  const stats = { ...base.stats }, sauvegardes = { ...base.sauvegardes };
  if (classe === 'marine') { stats.combat += 10; sauvegardes.corps += 10; sauvegardes.peur += 20; }
  if (classe === 'androide') { stats.intellect += 20; stats[statChoisie] -= 10; sauvegardes.peur += 60; }
  if (classe === 'scientifique') { stats.intellect += 10; stats[statChoisie] += 5; sauvegardes.mental += 30; }
  if (classe === 'teamster') {
    for (const [k] of STATS) stats[k] += 5;
    for (const [k] of SAUVEGARDES) sauvegardes[k] += 10;
  }
  for (const [k] of STATS) stats[k] = borne(stats[k]);
  for (const [k] of SAUVEGARDES) sauvegardes[k] = borne(sauvegardes[k]);
  return { stats, sauvegardes, blessuresMax: CLASSES_CREATION[classe].blessuresMax };
}

/** Nombre de compétences choisies par niveau : [Formées, Experts, Maîtres]. */
export const compteNiveaux = (choix: readonly string[]): Budget => {
  const c: Budget = [0, 0, 0];
  for (const id of choix) { const x = competence(id); if (x) c[x.niveau - 1]++; }
  return c;
};

const tient = (c: Budget, budgets: Budget[]) => budgets.some((b) => c.every((n, i) => n <= b[i]));

/** Les compétences offertes + choisies. */
export const acquises = (classe: ClasseCle, choix: readonly string[]): string[] => [...CLASSES_CREATION[classe].offertes, ...choix];

/** Une compétence bonus peut-elle être ajoutée ? Un prérequis acquis suffit, et le budget de la classe doit tenir. */
export function competencePossible(id: string, classe: ClasseCle, choix: readonly string[]): boolean {
  const x = competence(id);
  if (!x) return false;
  const a = acquises(classe, choix);
  if (a.includes(id)) return false;
  if (x.prerequis.length && !x.prerequis.some((p) => a.includes(p))) return false;
  const c = compteNiveaux(choix);
  c[x.niveau - 1]++;
  return tient(c, CLASSES_CREATION[classe].budgets);
}

/** Retire une compétence, puis celles qui n'ont plus aucun prérequis acquis (en cascade). */
export function retirerCompetence(id: string, classe: ClasseCle, choix: readonly string[]): string[] {
  const offertes = CLASSES_CREATION[classe].offertes;
  let reste = choix.filter((x) => x !== id);
  for (let change = true; change;) {
    change = false;
    reste = reste.filter((x) => {
      const p = competence(x)?.prerequis ?? [];
      const ok = !p.length || p.some((q) => offertes.includes(q) || reste.includes(q));
      if (!ok) change = true;
      return ok;
    });
  }
  return reste;
}

/** Le budget est-il rempli exactement (bouton SUIVANT actif) ? */
export const budgetRempli = (classe: ClasseCle, choix: readonly string[]): boolean => {
  const c = compteNiveaux(choix);
  return CLASSES_CREATION[classe].budgets.some((b) => c.every((n, i) => n === b[i]));
};

/** « 1 Expert OU 2 Formées » : le budget en clair. */
export function libelleBudget(classe: ClasseCle, en = false): string {
  const noms: Record<Niveau, [string, string]> = en
    ? { 1: ['Trained', 'Trained'], 2: ['Expert', 'Experts'], 3: ['Master', 'Masters'] }
    : { 1: ['Formée', 'Formées'], 2: ['Expert', 'Experts'], 3: ['Maître', 'Maîtres'] };
  return CLASSES_CREATION[classe].budgets
    .map((b) => b.map((n, i) => (n ? `${n} ${noms[(i + 1) as Niveau][n > 1 ? 1 : 0]}` : '')).filter(Boolean).join(en ? ' AND ' : ' ET '))
    .join(en ? ' OR ' : ' OU ');
}

// ---------- Tables du livre (importées par le Warden) ----------

export interface TablesLivre {
  /** 10 lots de départ par classe (1d10, de 0 à 9) ; dans un lot, les objets sont séparés par « ; ». */
  lots: Record<ClasseCle, string[]>;
  /** 100 trinkets (1d100, de 00 à 99). */
  trinkets: string[];
  /** 100 patchs (1d100, de 00 à 99). */
  patchs: string[];
  /** Les mêmes tables en anglais (bouton FR / EN) ; les inscriptions restent en anglais dans les deux. */
  en?: Omit<TablesLivre, 'en'>;
}

const listeTextes = (x: unknown, n: number): x is string[] =>
  Array.isArray(x) && x.length === n && x.every((s) => typeof s === 'string' && s.trim().length > 0);

/** Vérifie un fichier de tables du livre. Renvoie les tables, ou un message d'erreur. */
export function validerTablesLivre(x: unknown): TablesLivre | string {
  if (typeof x !== 'object' || x === null) return 'Le fichier doit contenir un objet { lots, trinkets, patchs }.';
  const o = x as Record<string, unknown>;
  const lots = o.lots as Record<string, unknown> | undefined;
  if (typeof lots !== 'object' || lots === null) return '« lots » manquant.';
  for (const c of ['marine', 'androide', 'scientifique', 'teamster'])
    if (!listeTextes(lots[c], 10)) return `« lots.${c} » doit contenir 10 textes.`;
  if (!listeTextes(o.trinkets, 100)) return '« trinkets » doit contenir 100 textes.';
  if (!listeTextes(o.patchs, 100)) return '« patchs » doit contenir 100 textes.';
  let en: TablesLivre['en'];
  if (o.en !== undefined) {
    const e = validerTablesLivre({ ...(o.en as object), en: undefined });
    if (typeof e === 'string') return `en : ${e}`;
    en = { lots: e.lots, trinkets: e.trinkets, patchs: e.patchs };
  }
  return { lots: lots as TablesLivre['lots'], trinkets: o.trinkets as string[], patchs: o.patchs as string[], ...(en ? { en } : {}) };
}

/** Objets d'un lot : « Armure de combat (PA 3); Fusil d'assaut » → deux objets. */
export const objetsDuLot = (lot: string): Fiche['materiel'] =>
  lot.split(/[;\n]/).map((s) => s.trim()).filter(Boolean).slice(0, 20).map((nom) => ({ nom: nom.slice(0, 40), detail: '' }));

/** Toutes les compétences, pour l'arbre de création (ordre du livre). */
export const ARBRE = COMPETENCES;
