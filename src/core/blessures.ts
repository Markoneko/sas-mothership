// Dégâts, blessures, saignement et jet de mort d'un PJ (capacité « blessures »), d'après le Player's Survival Guide 1E,
// p. 28, 29 et 32. Sans Miro ni Firebase.
// Le texte des blessures n'est PAS dans le code (dépôt public) : il est importé dans Firebase avec la table de panique.
import { d } from './dice';
import {
  HISTORIQUE_MAX, SAUVEGARDES, STATS, STRESS_MAX, armuresPortees, borner,
  type CaracCle, type Fiche, type Texte2,
} from './fiche';
import { validerTable, variationStress, type TablePanique } from './panique';
import { applyStress, type Jet } from './rules';

export const TYPES_BLESSURE = ['contondant', 'hemorragie', 'balle', 'feu', 'carnage'] as const;
export type TypeBlessure = (typeof TYPES_BLESSURE)[number];

/** Une ligne de la table des blessures (d10 de 0 à 9). */
export interface LigneBlessure {
  texte: string;
  en?: string;
  /** Séquelle durable : reste dans les conditions du PJ. */
  garde?: boolean;
  /** PV perdus à chaque round tant que le saignement n'est pas arrêté. */
  saignement?: number;
  /** Variation de stress : nombre ou dés (« 1d5 »). */
  stress?: number | string;
  stressMin?: number;
  /** Perte définitive de Force ou de Corps, en dés (« -1d10 »). */
  force?: number | string;
  corps?: number | string;
  /** Jets que la séquelle rend désavantagés. */
  desavantage?: (CaracCle | 'tout')[];
  /** Mort sans jet de mort. */
  mortImmediate?: boolean;
}
export interface ColonneBlessures { id: TypeBlessure; nom: Texte2; exemple: Texte2; lignes: LigneBlessure[] }
/** Résultat du jet de mort jusqu'au numéro `max` ; les dés à lancer s'écrivent {1d5} dans le texte. */
export interface LigneMort { max: number; texte: string; en?: string }
export interface TablesBlessures { types: ColonneBlessures[]; mort: LigneMort[] }

// ---------- Fichier importé par le Warden ----------

const DES = /^[+-]?\d+d\d+$/;
const CLES_DESAVANTAGE: string[] = [...STATS.map(([k]) => k), ...SAUVEGARDES.map(([k]) => k), 'tout'];
const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const estTexte = (x: unknown): x is string => typeof x === 'string' && !!x.trim();
const estTexte2 = (x: unknown) => estObjet(x) && estTexte(x.fr) && estTexte(x.en);
const estVariation = (x: unknown) => Number.isInteger(x) || (typeof x === 'string' && DES.test(x));

/** Vérifie les tables des blessures et du jet de mort. Renvoie les tables, ou un message d'erreur. */
export function validerBlessures(types: unknown, mort: unknown): TablesBlessures | string {
  if (!Array.isArray(types) || types.length !== TYPES_BLESSURE.length) return `Il faut ${TYPES_BLESSURE.length} types de blessure.`;
  for (const [i, id] of TYPES_BLESSURE.entries()) {
    const c = types[i] as unknown;
    if (!estObjet(c) || c.id !== id) return `Type de blessure ${i + 1} : « ${id} » attendu.`;
    if (!estTexte2(c.nom) || !estTexte2(c.exemple)) return `Blessures « ${id} » : « nom » et « exemple » en français et en anglais attendus.`;
    if (!Array.isArray(c.lignes) || c.lignes.length !== 10) return `Blessures « ${id} » : il faut exactement 10 lignes.`;
    for (const [n, x] of (c.lignes as unknown[]).entries()) {
      const ou = `Blessures « ${id} », ligne ${n}`;
      if (!estObjet(x) || !estTexte(x.texte)) return `${ou} : « texte » manquant.`;
      if (x.en !== undefined && !estTexte(x.en)) return `${ou} : « en » doit être un texte.`;
      for (const k of ['saignement', 'stressMin'] as const)
        if (x[k] !== undefined && !(Number.isInteger(x[k]) && (x[k] as number) >= 0)) return `${ou} : « ${k} » doit être un entier positif.`;
      for (const k of ['stress', 'force', 'corps'] as const)
        if (x[k] !== undefined && !estVariation(x[k])) return `${ou} : « ${k} » doit être un nombre ou des dés (ex. -1d10).`;
      if (x.desavantage !== undefined && !(Array.isArray(x.desavantage) && x.desavantage.every((k) => CLES_DESAVANTAGE.includes(k as string))))
        return `${ou} : « desavantage » inconnu.`;
    }
  }
  if (!Array.isArray(mort) || !mort.length || mort.length > 10) return 'Jet de mort : liste de résultats manquante.';
  let avant = -1;
  for (const x of mort as unknown[]) {
    if (!estObjet(x) || !estTexte(x.texte) || !Number.isInteger(x.max) || (x.max as number) <= avant) return 'Jet de mort : chaque résultat a un « max » croissant et un « texte ».';
    avant = x.max as number;
  }
  if (avant !== 9) return 'Jet de mort : le dernier « max » doit être 9.';
  return { types: types as ColonneBlessures[], mort: mort as LigneMort[] };
}

/**
 * Fichier « panique et blessures » : { panique, blessures, mort }.
 * Un ancien fichier (la liste des 20 effets de panique seule) reste accepté, sans blessures.
 */
export function validerFichierPanique(x: unknown): { panique: TablePanique; blessures?: TablesBlessures } | string {
  const seule = Array.isArray(x);
  if (!seule && !estObjet(x)) return 'Le fichier doit contenir « panique », « blessures » et « mort ».';
  const panique = validerTable(seule ? x : (x as Record<string, unknown>).panique);
  if (typeof panique === 'string') return panique;
  if (seule) return { panique };
  const o = x as Record<string, unknown>;
  const blessures = validerBlessures(o.blessures, o.mort);
  return typeof blessures === 'string' ? blessures : { panique, blessures };
}

// ---------- Dégâts, armure, soins ----------

/** Protection portée, armures détruites exclues : les PA s'additionnent, la meilleure réduction compte. */
export function protection(f: Pick<Fiche, 'armures'>): { pa: number; rd: number } {
  const a = armuresPortees(f).filter((x) => !x.detruite);
  return { pa: a.reduce((s, x) => s + x.pa, 0), rd: Math.max(0, ...a.map((x) => x.rd)) };
}

type ModifPV = Pick<Fiche, 'pv' | 'blessures' | 'aTirer'>;

/** Retire des PV sans armure : à 0, une blessure (à tirer) et les PV repartent du maximum moins le reste. */
export function perdrePV(f: Pick<Fiche, 'pv' | 'pvMax' | 'blessures' | 'blessuresMax' | 'aTirer'>, n: number): ModifPV {
  let { pv, blessures, aTirer } = f;
  if (n <= 0) return { pv, blessures, aTirer };
  pv -= n;
  while (pv <= 0 && blessures < f.blessuresMax) {
    blessures += 1; aTirer += 1;
    // Fiche sans PV maximum (jamais remplie) : une seule blessure par coup.
    if (blessures === f.blessuresMax || f.pvMax <= 0) break;
    pv += f.pvMax;
  }
  return { pv: Math.max(0, pv), blessures, aTirer };
}

export interface Coup { modif: Partial<Fiche>; arret: boolean; armureDetruite: boolean; perdus: number; rd: number; pa: number }

/**
 * Un coup reçu : réduction d'abord ; sous les PA, rien ne passe ; sinon l'armure casse et le reste passe. AA : ignore et détruit.
 * Sans armure (chute, poison, asphyxie) : tout passe et l'armure reste intacte.
 */
export function encaisser(f: Fiche, degats: number, type: 'normal' | 'aa' | 'sansArmure' = 'normal'): Coup {
  if (type === 'sansArmure') return { modif: perdrePV(f, degats), arret: degats <= 0, armureDetruite: false, perdus: Math.max(0, degats), rd: 0, pa: 0 };
  const aa = type === 'aa';
  const { pa, rd } = protection(f);
  const recu = Math.max(0, degats - rd);
  if (recu === 0 || (!aa && recu < pa)) return { modif: {}, arret: true, armureDetruite: false, perdus: 0, rd, pa };
  const perdus = aa ? recu : recu - pa;
  const modif: Partial<Fiche> = perdrePV(f, perdus);
  if (pa > 0) modif.armures = f.armures.map((x) => (x.porte && !x.detruite ? { ...x, detruite: true } : x));
  return { modif, arret: false, armureDetruite: pa > 0, perdus, rd, pa };
}

/** Un round de saignement : ces PV ignorent l'armure. */
export const saigner = (f: Fiche): ModifPV => perdrePV(f, f.saignement);

export const soigner = (f: Fiche, n: number): Pick<Fiche, 'pv'> => ({ pv: Math.min(f.pvMax, f.pv + Math.max(0, n)) });

/** Une blessure guérie ; un PJ qui était à 0 PV en retrouve 1. */
export const guerirBlessure = (f: Fiche): ModifPV => ({
  blessures: Math.max(0, f.blessures - 1), pv: Math.min(f.pvMax, Math.max(1, f.pv)), aTirer: Math.min(f.aTirer, Math.max(0, f.blessures - 1)),
});

// ---------- Tirage de la blessure ----------

/** d10 lu de 0 à 9, comme dans les tables du livre. */
const d10z = (de: (faces: number) => number) => de(10) % 10;

export type ModeBlessure = 'normal' | 'pire' | 'doux';
export type Gravite = 'egratignure' | 'legere' | 'grave' | 'letale' | 'fatale';
export const gravite = (n: number): Gravite => (n === 0 ? 'egratignure' : n <= 4 ? 'legere' : n <= 6 ? 'grave' : n <= 8 ? 'letale' : 'fatale');

/** Tire la blessure et applique ses conséquences. [+] : deux dés, le pire ; [–] : deux dés, le plus doux. */
export function tirerBlessure(
  f: Fiche, tables: TablesBlessures, type: TypeBlessure, mode: ModeBlessure = 'normal',
  de: (faces: number) => number = d, maintenant: number = Date.now(),
): Partial<Fiche> & Pick<Fiche, 'jets' | 'aTirer'> {
  const des = mode === 'normal' ? [d10z(de)] : [d10z(de), d10z(de)];
  const n = mode === 'doux' ? Math.min(...des) : Math.max(...des);
  const x = tables.types.find((c) => c.id === type)!.lignes[n];
  const b: NonNullable<Jet['blessure']> = { type, ligne: n };
  const modif: Partial<Fiche> = {};
  if (x.saignement) { modif.saignement = borner(f.saignement + x.saignement, 0, 99); b.saignement = x.saignement; }
  const stressMin = Math.min(STRESS_MAX, f.stressMin + (x.stressMin ?? 0));
  if (stressMin !== f.stressMin) { modif.stressMin = stressMin; b.stressMin = stressMin - f.stressMin; }
  const delta = variationStress(x.stress, de);
  if (delta || stressMin > f.stress) {
    const s = applyStress(f.stress, delta, stressMin);
    modif.stress = s.stress;
    modif.stressEnTrop = f.stressEnTrop + s.overflow;
    if (delta) b.stress = delta;
  }
  const force = Math.abs(variationStress(x.force, de));
  if (force) { modif.stats = { ...f.stats, force: Math.max(0, f.stats.force - force) }; b.force = force; }
  const corps = Math.abs(variationStress(x.corps, de));
  if (corps) { modif.sauvegardes = { ...f.sauvegardes, corps: Math.max(0, f.sauvegardes.corps - corps) }; b.corps = corps; }
  // Blessure létale : jet de mort dans 1d10 rounds sans soins ; fatale : tout de suite.
  if (gravite(n) === 'letale') b.rounds = de(10);
  if (x.mortImmediate) b.mortImmediate = true;
  if (x.garde && !f.conditions.includes(x.texte)) modif.conditions = [...f.conditions, x.texte];
  const jet: Jet = {
    type: 'blessure', nom: tables.types.find((c) => c.id === type)!.nom.fr, blessure: b, effets: [x.texte],
    valeur: n, bonus: 0, cible: 0, mode: 'normal', des, n, ok: false, crit: false, panique: false, heure: maintenant,
  };
  return { ...modif, aTirer: Math.max(0, f.aTirer - 1), jets: [jet, ...f.jets].slice(0, HISTORIQUE_MAX) };
}

const lignes = (t: TablesBlessures | null) => (t?.types ?? []).flatMap((c) => c.lignes);

/** Une séquelle de la fiche donne-t-elle [–] à ce jet ? */
export const desavantageDe = (t: TablesBlessures | null, f: Pick<Fiche, 'conditions'>, cle: CaracCle): boolean =>
  lignes(t).some((x) => !!x.desavantage && (x.desavantage.includes('tout') || x.desavantage.includes(cle)) && f.conditions.includes(x.texte));

/** Texte français gardé sur la fiche (séquelle, effet) dans la langue voulue, s'il vient de la table. */
export const blessureAffichee = (t: TablesBlessures | null, texte: string, en: boolean): string =>
  (en && lignes(t).find((x) => x.texte === texte)?.en) || texte;

// ---------- Jet de mort (secret, lancé par le Warden) ----------

/** Résultat gardé côté Warden : le d10 (0 à 9) et les dés demandés par le texte. */
export interface JetDeMort { n: number; des: number[]; heure: number }
const A_LANCER = /\{(\d+d\d+)\}/g;
const ligneMort = (t: TablesBlessures, n: number) => t.mort.find((x) => n <= x.max)!;

export function lancerMort(t: TablesBlessures, de: (faces: number) => number = d, maintenant: number = Date.now()): JetDeMort {
  const n = d10z(de);
  return { n, des: [...ligneMort(t, n).texte.matchAll(A_LANCER)].map((m) => variationStress(m[1], de)), heure: maintenant };
}
export function texteMort(t: TablesBlessures, j: JetDeMort, en: boolean): string {
  const x = ligneMort(t, j.n);
  let i = 0;
  return ((en && x.en) || x.texte).replace(A_LANCER, () => String(j.des[i++] ?? '?'));
}
