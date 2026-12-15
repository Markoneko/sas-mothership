// Panique (capacité « panique »), d'après le Player's Survival Guide 1E, p. 20-21. Sans Miro ni Firebase.
// Le texte de la table de panique n'est PAS dans le code (dépôt public) : il est importé dans Firebase.
import { d, d100 } from './dice';
import { HISTORIQUE_MAX, SAUVEGARDES, STRESS_MAX, libelleCarac, type Fiche, type SauvegardeCle } from './fiche';
import { applyStress, evalRoll, pick, type Jet, type RollMode } from './rules';

/** Une entrée de la table de panique (20 entrées, d20 de 1 à 20). */
export interface EntreePanique {
  texte: string;
  /** Variation de stress : un nombre (+1, -2) ou des dés (« -1d5 », « +1d10 »). */
  stress?: number | string;
  /** Hausse du stress minimum. */
  stressMin?: number;
  /** Condition ajoutée à la fiche. */
  condition?: string;
  /** Nombre d'effets supplémentaires à tirer (« Problèmes en cascade »). */
  relancer?: number;
  /** Version anglaise du texte et de la condition (proposition interface-anglaise, option A). */
  en?: { texte: string; condition?: string };
}
export type TablePanique = EntreePanique[];

export const TABLE_VIDE = "Table de panique vide : demande au Warden de l'importer.";
const DES = /^[+-]?\d+d\d+$/;

/** Vérifie un fichier de table de panique. Renvoie la table, ou un message d'erreur. */
export function validerTable(x: unknown): TablePanique | string {
  if (!Array.isArray(x)) return 'Le fichier doit contenir une liste de 20 entrées.';
  if (x.length !== 20) return `Il faut exactement 20 entrées (le fichier en a ${x.length}).`;
  for (const [i, e] of x.entries()) {
    const n = i + 1;
    if (typeof e !== 'object' || e === null) return `Entrée ${n} : ce n'est pas un objet.`;
    const o = e as Record<string, unknown>;
    if (typeof o.texte !== 'string' || !o.texte.trim()) return `Entrée ${n} : « texte » manquant.`;
    if (o.stress !== undefined && !(Number.isInteger(o.stress) || (typeof o.stress === 'string' && DES.test(o.stress))))
      return `Entrée ${n} : « stress » doit être un nombre ou des dés (ex. -1d5).`;
    for (const k of ['stressMin', 'relancer'] as const)
      if (o[k] !== undefined && !(Number.isInteger(o[k]) && (o[k] as number) >= 0)) return `Entrée ${n} : « ${k} » doit être un entier positif.`;
    if (o.condition !== undefined && typeof o.condition !== 'string') return `Entrée ${n} : « condition » doit être un texte.`;
    if (o.en !== undefined) {
      const en = o.en as Record<string, unknown> | null;
      if (typeof en !== 'object' || en === null || typeof en.texte !== 'string' || !en.texte.trim()) return `Entrée ${n} : « en.texte » manquant.`;
      if ((o.condition === undefined) !== (en.condition === undefined) || (en.condition !== undefined && typeof en.condition !== 'string'))
        return `Entrée ${n} : « en.condition » doit accompagner « condition ».`;
    }
  }
  return x as TablePanique;
}

/** Valeur d'une variation de stress : nombre tel quel, ou dés lancés (« -1d5 »). */
export function variationStress(v: number | string | undefined, de: (faces: number) => number = d): number {
  if (v === undefined) return 0;
  if (typeof v === 'number') return v;
  const signe = v.startsWith('-') ? -1 : 1;
  const [nb, faces] = v.replace(/^[+-]/, '').split('d').map(Number);
  let total = 0;
  for (let i = 0; i < nb; i++) total += de(faces);
  return signe * total;
}

type ModifPanique = Pick<Fiche, 'jets' | 'stress' | 'stressMin' | 'conditions' | 'etat' | 'stressEnTrop'>;

/**
 * Jet de panique : d20, réussi si le dé est strictement au-dessus du stress, panique sinon.
 * En cas de panique, applique l'effet de la table (stress, stress minimum, condition, relance)
 * et passe le portrait en « panique ».
 */
export function lancerPanique(
  f: Fiche, table: TablePanique | null | undefined, mode: RollMode = 'normal',
  d20: () => number = () => d(20), de: (faces: number) => number = d, maintenant: number = Date.now(),
): ModifPanique {
  const des = mode === 'normal' ? [d20()] : [d20(), d20()];
  const ok = (n: number) => n > f.stress;
  // Avantage : un dé réussi l'emporte ; si les deux paniquent, le plus petit (effets plus doux).
  // Désavantage : un dé raté l'emporte ; si les deux paniquent, le plus grand (effets plus durs).
  const n = des.reduce((a, b) => {
    if (mode === 'normal') return a;
    if (ok(a) !== ok(b)) return (mode === 'avantage') === ok(a) ? a : b;
    return (mode === 'avantage') === (a < b) ? a : b;
  });
  const r = { n, ok: ok(n) };
  const jet: Jet = {
    type: 'panique', nom: 'Panique', valeur: f.stress, bonus: 0, cible: f.stress, mode,
    des, n: r.n, ok: r.ok, crit: false, panique: false, heure: maintenant,
  };
  const base = { stress: f.stress, stressMin: f.stressMin, conditions: f.conditions, etat: f.etat, stressEnTrop: f.stressEnTrop };
  if (r.ok) return { ...base, jets: [jet, ...f.jets].slice(0, HISTORIQUE_MAX) };

  let { stress, stressMin, stressEnTrop } = base;
  const conditions = [...f.conditions];
  const effets: string[] = [];
  if (!table || table.length !== 20) effets.push(TABLE_VIDE);
  else {
    const numeros = [r.n];
    for (let i = 0; i < numeros.length && i < 3; i++) {
      const e = table[numeros[i] - 1];
      effets.push(`${numeros[i]}. ${e.texte}`);
      if (e.relancer && i === 0) for (let k = 0; k < e.relancer; k++) numeros.push(d20());
      stressMin = Math.min(STRESS_MAX, stressMin + (e.stressMin ?? 0));
      const s = applyStress(stress, variationStress(e.stress, de), stressMin);
      stress = s.stress;
      stressEnTrop += s.overflow;
      if (e.condition && !conditions.includes(e.condition)) conditions.push(e.condition);
    }
  }
  stress = Math.max(stress, stressMin);
  return {
    jets: [{ ...jet, effets }, ...f.jets].slice(0, HISTORIQUE_MAX),
    stress, stressMin, stressEnTrop, conditions, etat: 'panique',
  };
}

/** Pire sauvegarde du PJ (la plus basse), pour la sauvegarde de repos. */
export const pireSauvegarde = (f: Fiche): SauvegardeCle =>
  SAUVEGARDES.map(([k]) => k).reduce((a, b) => (f.sauvegardes[b] < f.sauvegardes[a] ? b : a));

/**
 * Sauvegarde de repos (p. 20) : jet sur la pire sauvegarde. Réussie, le stress baisse du chiffre
 * des unités du dé, sans passer sous le minimum ; ratée, +1 stress. Un échec critique demande un jet de panique.
 */
export function lancerRepos(
  f: Fiche, mode: RollMode = 'normal', tirer: () => number = d100, maintenant: number = Date.now(),
): Pick<Fiche, 'jets' | 'stress' | 'stressEnTrop'> & { stressEnTropSur?: SauvegardeCle } {
  const cle = pireSauvegarde(f);
  const valeur = f.sauvegardes[cle];
  const des = mode === 'normal' ? [tirer()] : [tirer(), tirer()];
  const r = des.map((n) => evalRoll(n, valeur)).reduce((a, b) => pick(a, b, mode));
  const jet: Jet = {
    type: 'repos', cle, nom: `Repos (${libelleCarac(cle)})`, valeur, bonus: 0, cible: valeur, mode,
    des, n: r.n, ok: r.ok, crit: r.crit, panique: !r.ok && r.crit, heure: maintenant,
  };
  const jets = [jet, ...f.jets].slice(0, HISTORIQUE_MAX);
  if (r.ok) return { jets, stress: Math.max(f.stressMin, f.stress - (r.n % 10)), stressEnTrop: f.stressEnTrop };
  const s = applyStress(f.stress, 1, f.stressMin);
  return { jets, stress: s.stress, stressEnTrop: f.stressEnTrop + s.overflow, ...(s.overflow ? { stressEnTropSur: cle } : {}) };
}

// ---------- Affichage en anglais (proposition interface-anglaise, option A) ----------
// La fiche garde toujours le texte français tiré de la table ; la traduction se fait à l'affichage.

/** Effet de panique de l'historique (« 7. CAUCHEMARS… ») dans la langue voulue. */
export function effetAffiche(table: TablePanique | null, effet: string, en: boolean): string {
  if (!en || !table) return effet;
  const m = /^(\d+)\. (.*)$/s.exec(effet);
  const e = m ? table[Number(m[1]) - 1] : undefined;
  return m && e?.en && e.texte === m[2] ? `${m[1]}. ${e.en.texte}` : effet;
}

/** Condition de la fiche dans la langue voulue (reconnue si elle vient de la table). */
export function conditionAffichee(table: TablePanique | null, condition: string, en: boolean): string {
  if (!en || !table) return condition;
  return table.find((e) => e.condition === condition)?.en?.condition ?? condition;
}
