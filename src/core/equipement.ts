// Catalogue d'équipement (capacité « equipement »), d'après le Player's Survival Guide 1E, p. 10-16.
// Sans Miro ni Firebase. Le texte du catalogue n'est PAS dans le code (dépôt public) : il est importé
// une fois par le Warden dans Firebase (tables/equipement), comme les tables de création.
import { d } from './dice';
import { competence } from './competences';
import {
  ARMES_MAX, ARMURES_MAX, CREDITS_MAX, HISTORIQUE_MAX, OBJETS_MAX, PORTEES, borner, paDansLeTexte,
  type Arme, type Armure, type Fiche, type Objet, type Portee, type Texte2, type Trad,
} from './fiche';
import type { Jet } from './rules';
import type { TablesLivre } from './creation';

export type { Texte2 };

type Langue = 'fr' | 'en';

export interface LigneArme {
  id: string; nom: Texte2; cout: number; portee: Portee;
  /** « 3d10 », « 1d10+1 », « 1 », « For/10 ». */
  degats: string;
  /** Coups par chargeur ; 0 = arme sans munitions (corps à corps, soudeur). */
  coups: number;
  blessure: Texte2; special: Texte2;
  /** Compétence proposée (id). */
  competence: string;
  aa: boolean;
}
export interface LigneArmure {
  id: string; nom: Texte2; cout: number; pa: number; rd: number; lourde: boolean; o2: Texte2; special: Texte2;
}
export interface LigneObjet { id: string; nom: Texte2; cout: number; description: Texte2 }
export interface Catalogue { armes: LigneArme[]; armures: LigneArmure[]; objets: LigneObjet[] }
export type Ligne = LigneArme | LigneArmure | LigneObjet;

// ---------- Validation du fichier importé ----------

const estTexte2 = (x: unknown, vide = true): x is Texte2 => {
  const o = x as Texte2;
  return typeof o === 'object' && o !== null && typeof o.fr === 'string' && typeof o.en === 'string'
    && (vide || (o.fr.trim() !== '' && o.en.trim() !== ''));
};
const nombre = (x: unknown, min: number, max: number) => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;

/** Vérifie un fichier de catalogue. Renvoie le catalogue, ou un message d'erreur qui dit où est le problème. */
export function validerCatalogue(x: unknown): Catalogue | string {
  if (typeof x !== 'object' || x === null) return 'Le fichier doit contenir un objet { armes, armures, objets }.';
  const o = x as Record<string, unknown>;
  const ids = new Set<string>();
  const base = (l: Record<string, unknown>, ou: string): string | null => {
    if (typeof l.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(l.id)) return `${ou} : « id » invalide.`;
    if (ids.has(l.id)) return `${ou} : id « ${l.id} » en double.`;
    ids.add(l.id);
    if (!estTexte2(l.nom, false)) return `${ou} : « nom » doit avoir fr et en.`;
    if (!nombre(l.cout, 0, 10_000_000)) return `${ou} : « cout » invalide.`;
    return null;
  };
  const listes: [keyof Catalogue, number][] = [['armes', 60], ['armures', 30], ['objets', 150]];
  for (const [cle, max] of listes)
    if (!Array.isArray(o[cle]) || (o[cle] as unknown[]).length === 0 || (o[cle] as unknown[]).length > max)
      return `« ${cle} » doit être une liste de 1 à ${max} lignes.`;
  for (const [i, l] of (o.armes as Record<string, unknown>[]).entries()) {
    const ou = `armes[${i}]`;
    const e = base(l, ou); if (e) return e;
    if (!(PORTEES as readonly string[]).includes(l.portee as string)) return `${ou} : « portee » invalide.`;
    if (typeof l.degats !== 'string' || !l.degats.trim()) return `${ou} : « degats » manquant.`;
    if (!nombre(l.coups, 0, 999)) return `${ou} : « coups » invalide.`;
    if (!estTexte2(l.blessure) || !estTexte2(l.special)) return `${ou} : « blessure » et « special » doivent avoir fr et en.`;
    if (typeof l.competence !== 'string' || (l.competence !== '' && !competence(l.competence))) return `${ou} : « competence » inconnue.`;
    if (typeof l.aa !== 'boolean') return `${ou} : « aa » doit valoir true ou false.`;
  }
  for (const [i, l] of (o.armures as Record<string, unknown>[]).entries()) {
    const ou = `armures[${i}]`;
    const e = base(l, ou); if (e) return e;
    if (!nombre(l.pa, 0, 99) || !nombre(l.rd, 0, 99)) return `${ou} : « pa » et « rd » invalides.`;
    if (typeof l.lourde !== 'boolean') return `${ou} : « lourde » doit valoir true ou false.`;
    if (!estTexte2(l.o2) || !estTexte2(l.special)) return `${ou} : « o2 » et « special » doivent avoir fr et en.`;
  }
  for (const [i, l] of (o.objets as Record<string, unknown>[]).entries()) {
    const ou = `objets[${i}]`;
    const e = base(l, ou); if (e) return e;
    if (!estTexte2(l.description)) return `${ou} : « description » doit avoir fr et en.`;
  }
  return { armes: o.armes as LigneArme[], armures: o.armures as LigneArmure[], objets: o.objets as LigneObjet[] };
}

// ---------- Recherche et conversion ----------

/** Sans accents ni majuscules ni ponctuation, pour comparer des noms. */
export const normaliser = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Lignes dont le nom (en français ou en anglais) contient la recherche. */
export function chercher<T extends Ligne>(lignes: readonly T[], recherche: string): T[] {
  const q = normaliser(recherche);
  if (!q) return [...lignes];
  return lignes.filter((x) => normaliser(x.nom.fr).includes(q) || normaliser(x.nom.en).includes(q));
}

export const coupe = (s: string, n: number) => s.trim().slice(0, n);

/** Arme pré-remplie depuis une ligne du catalogue, chargeur plein. */
export const armeDuCatalogue = (x: LigneArme, l: Langue): Arme => ({
  nom: coupe(x.nom[l], 40), degats: coupe(x.degats, 20), competence: x.competence, munitions: x.coups, max: x.coups,
  portee: x.portee, blessure: coupe(x.blessure[l], 40), special: coupe(x.special[l], 120), aa: x.aa, ref: x.id,
});

export const armureDuCatalogue = (x: LigneArmure, l: Langue): Armure => ({
  nom: coupe(x.nom[l], 40), pa: x.pa, rd: x.rd, lourde: x.lourde, o2: coupe(x.o2[l], 20), special: coupe(x.special[l], 120),
  porte: false, detruite: false, ref: x.id,
});

export const objetDuCatalogue = (x: LigneObjet, l: Langue): Objet => {
  // « Automed (x5) » : la quantité passe dans la précision.
  const m = /^(.*?)\s*\((x\d+|\d+\s*m)\)\s*$/i.exec(x.nom[l]);
  return { nom: coupe(m ? m[1] : x.nom[l], 40), detail: m ? m[2] : '', ref: x.id };
};

/** Description d'un objet du matériel, s'il vient du catalogue. */
export const descriptionObjet = (c: Catalogue | null, o: Objet, l: Langue): string =>
  (o.ref && c?.objets.find((x) => x.id === o.ref)?.description[l]) || '';

/** Achat (option C) : nouveaux crédits, ou null si le PJ n'a pas assez. */
export const payer = (credits: number, cout: number): number | null => (cout > credits ? null : credits - cout);

/** Crédits trouvés ou perdus, notés à la main : jamais sous 0. */
export const modifierCredits = (credits: number, delta: number): number => borner(credits + delta, 0, CREDITS_MAX);

// ---------- Lots de départ reliés au catalogue (option D) ----------

const SANS_PARENTHESE = (s: string) => s.replace(/\s*\([^)]*\)\s*/g, ' ').trim();

/** Trouve une ligne du catalogue par son nom (les quantités entre parenthèses sont ignorées). */
function trouver<T extends Ligne>(lignes: readonly T[], nom: string): T | undefined {
  const n = normaliser(SANS_PARENTHESE(nom));
  if (!n) return undefined;
  return lignes.find((x) => normaliser(SANS_PARENTHESE(x.nom.fr)) === n || normaliser(SANS_PARENTHESE(x.nom.en)) === n);
}

/**
 * Équipe un PJ avec un lot de départ : « Armure de combat standard (PA 7); Revolver (12 balles); Lampe torche ».
 * Une armure (PA n) devient une armure portée ; une arme ou un objet reconnu dans le catalogue arrive complet ;
 * « Cutter (comme scalpel) » prend les chiffres du scalpel ; le reste devient un objet. Sans catalogue,
 * seules les armures sont reconnues (grâce aux PA).
 */
export function equiperDuLot(lot: string, c: Catalogue | null, l: Langue = 'fr'): Pick<Fiche, 'armes' | 'armures' | 'materiel'> {
  const armes: Arme[] = [], armures: Armure[] = [], materiel: Objet[] = [];
  for (const brut of lot.split(/[;\n]/).map((s) => s.trim()).filter(Boolean)) {
    const nom = coupe(SANS_PARENTHESE(brut), 40) || coupe(brut, 40);
    const paren = /\(([^)]*)\)/.exec(brut)?.[1]?.trim() ?? '';
    const pa = paDansLeTexte({ nom: brut, detail: '' });
    if (pa !== null) {
      const x = c && trouver(c.armures, brut);
      armures.push(x ? { ...armureDuCatalogue(x, l), nom, porte: true }
        : { nom, pa, rd: 0, lourde: false, o2: '', special: '', porte: true, detruite: false });
      continue;
    }
    const comme = /^(?:comme|like|as)\s+([^,]+)/i.exec(paren)?.[1] ?? '';
    const arme = c && (trouver(c.armes, brut) ?? (comme ? trouver(c.armes, comme) : undefined));
    if (arme) {
      const a: Arme = { ...armeDuCatalogue(arme, l), nom };
      if (comme) a.special = coupe(paren, 120);
      // « (1 balle) », « (12 balles) » : coups chargés, le surplus en réserve ; « (3 chargeurs) » : en réserve.
      const coups = /^(\d+)\s*(balles?|cartouches?|tirs?|charges?|clous?|fusees?|fusées?|rounds?|shots?)\b/i.exec(paren);
      let reserve = comme ? '' : paren;
      if (coups && a.max > 0) {
        const n = Number(coups[1]);
        a.munitions = Math.min(n, a.max);
        reserve = n > a.max ? `${n - a.max} ${coups[2]}` : '';
      }
      armes.push(a);
      if (reserve) materiel.push({ nom: coupe(`${l === 'en' ? 'Ammo' : 'Munitions'} ${nom}`, 40), detail: coupe(reserve, 20) });
      continue;
    }
    const objet = c && (trouver(c.objets, brut) ?? (comme ? trouver(c.objets, comme) : undefined));
    if (objet) { materiel.push({ ...objetDuCatalogue(objet, l), nom, detail: coupe(paren, 20) }); continue; }
    materiel.push({ nom, detail: coupe(paren, 20) });
  }
  return { armes: armes.slice(0, ARMES_MAX), armures: armures.slice(0, ARMURES_MAX), materiel: materiel.slice(0, OBJETS_MAX) };
}

// ---------- Jet de dégâts (option A) ----------

export interface Degats { des: number[]; total: number }

/**
 * Lance les dégâts d'une arme : « 3d10 », « 1d10+1 », « 2d10 + 5 », « 2d10x5 », « 1 », « For/10 » (mains nues).
 * Un d10 va de 1 à 10 (le 0 compte 10), un d100 de 1 à 100. Renvoie null si la formule n'est pas lisible.
 */
export function lancerDegats(formule: string, force: number, de: (faces: number) => number = d): Degats | null {
  const f = formule.toLowerCase().replace(/\s+/g, '');
  if (/^(str|for|force)\/10/.test(f)) return { des: [], total: Math.floor(force / 10) };
  const fixe = /^(\d+)(?:dmg|dég|deg)?$/.exec(f);
  if (fixe) return { des: [], total: Number(fixe[1]) };
  const m = /^(\d*)d(\d+)(?:[x×](\d+))?([+-]\d+)?/.exec(f);
  if (!m) return null;
  const n = Math.min(20, Number(m[1] || 1)), faces = Number(m[2]);
  if (n < 1 || faces < 2) return null;
  const des = Array.from({ length: n }, () => de(faces));
  return { des, total: Math.max(0, des.reduce((a, b) => a + b, 0) * Number(m[3] ?? 1) + Number(m[4] ?? 0)) };
}

/** Jet de dégâts d'une arme de la fiche, enregistré dans les derniers jets. */
export function jetDegats(f: Fiche, index: number, de: (faces: number) => number = d, maintenant = Date.now()): Pick<Fiche, 'jets'> | null {
  const a = f.armes[index];
  if (!a) return null;
  const r = lancerDegats(a.degats, f.stats.force, de);
  if (!r) return null;
  const jet: Jet = {
    type: 'degats', nom: a.nom, arme: a.nom, formule: a.degats, valeur: r.total, bonus: 0, cible: 0, mode: 'normal',
    des: r.des, n: r.total, ok: true, crit: false, panique: false, heure: maintenant,
  };
  return { jets: [jet, ...f.jets].slice(0, HISTORIQUE_MAX) };
}

// ---------- Traduction à l'affichage (recette catalogue-equipement, R4) ----------

/** Texte dans la langue choisie, s'il n'a pas été modifié par le joueur ; sinon tel quel. */
export const traduire = (texte: string, t2: Texte2 | undefined, l: Langue): string =>
  t2 && (texte === t2.fr || texte === t2.en) ? t2[l] : texte;

/**
 * Dictionnaire tiré des tables du livre (FR et EN) : retrouve les traductions des PJ créés avant qu'elles
 * ne soient enregistrées sur la fiche (un « Tournevis » d'un ancien lot passe en « Screwdriver »).
 */
export interface Dico { elements: Map<string, Trad>; textes: Map<string, Texte2> }

export function dictionnaire(t: TablesLivre | null | undefined, c: Catalogue | null | undefined): Dico | null {
  if (!t?.en) return null;
  const elements = new Map<string, Trad>(), textes = new Map<string, Texte2>();
  for (const classe of Object.keys(t.lots) as (keyof TablesLivre['lots'])[])
    t.lots[classe].forEach((fr, i) => {
      const r = equiperDuLotBilingue(fr, t.en!.lots[classe][i], c ?? null, 'fr');
      for (const x of [...r.armes, ...r.armures, ...r.materiel] as { nom: string; trad?: Trad }[]) {
        if (!x.trad) continue;
        if (!elements.has(x.nom)) elements.set(x.nom, x.trad);
        if (x.trad.nom && !elements.has(x.trad.nom.en)) elements.set(x.trad.nom.en, x.trad);
      }
    });
  const paires = (fr: string[], en: string[]) => fr.forEach((x, i) => { const t2 = { fr: x, en: en[i] }; textes.set(x, t2); textes.set(en[i], t2); });
  paires(t.trinkets, t.en.trinkets);
  paires(t.patchs, t.en.patchs);
  return { elements, textes };
}

/** Applique les traductions d'un élément venu d'un lot (champ par champ). */
function selonTrad<T extends { nom: string; trad?: Trad }>(x: T, l: Langue, d?: Dico | null): T {
  const tr = x.trad ?? d?.elements.get(x.nom);
  if (!tr) return x;
  const r: Record<string, unknown> = { ...x };
  for (const [k, t2] of Object.entries(tr)) if (typeof r[k] === 'string') r[k] = traduire(r[k] as string, t2, l);
  return r as T;
}

/** Arme affichée dans la langue choisie : les noms communs se traduisent, un nom donné par le joueur reste. */
export function armeAffichee(c: Catalogue | null | undefined, a0: Arme, l: Langue, d?: Dico | null): Arme {
  const a = selonTrad(a0, l, d);
  const x = a.ref ? c?.armes.find((y) => y.id === a.ref) : undefined;
  if (!x) return a;
  return { ...a, nom: traduire(a.nom, x.nom, l), blessure: traduire(a.blessure ?? '', x.blessure, l), special: traduire(a.special ?? '', x.special, l) };
}

export function armureAffichee(c: Catalogue | null | undefined, a0: Armure, l: Langue, d?: Dico | null): Armure {
  const a = selonTrad(a0, l, d);
  const x = a.ref ? c?.armures.find((y) => y.id === a.ref) : undefined;
  if (!x) return a;
  return { ...a, nom: traduire(a.nom, x.nom, l), o2: traduire(a.o2, x.o2, l), special: traduire(a.special, x.special, l) };
}

export function objetAffiche(c: Catalogue | null | undefined, o0: Objet, l: Langue, d?: Dico | null): Objet {
  const o = selonTrad(o0, l, d);
  const x = o.ref ? c?.objets.find((y) => y.id === o.ref) : undefined;
  if (!x) return o;
  const fr = objetDuCatalogue(x, 'fr').nom, en = objetDuCatalogue(x, 'en').nom;
  return { ...o, nom: traduire(o.nom, { fr, en }, l) };
}

/** Trinket ou patch dans la langue choisie (les inscriptions restent en anglais dans les deux tables). */
export const trinketAffiche = (f: Pick<Fiche, 'trinket' | 'patch' | 'trad'>, champ: 'trinket' | 'patch', l: Langue, d?: Dico | null): string =>
  traduire(f[champ], f.trad?.[champ] ?? d?.textes.get(f[champ]), l);

/** Ajoute à chaque élément de `a` (langue l) les textes de son jumeau `b` (autre langue), champ par champ. */
function jumeler<T extends { trad?: Trad }>(a: T[], b: T[], l: Langue): T[] {
  if (a.length !== b.length) return a;
  return a.map((x, i) => {
    const t: Trad = {};
    for (const k of CHAMPS) {
      const va = (x as Record<string, unknown>)[k], vb = (b[i] as Record<string, unknown>)[k];
      if (typeof va === 'string' && typeof vb === 'string' && va && vb && va !== vb) t[k] = l === 'fr' ? { fr: va, en: vb } : { fr: vb, en: va };
    }
    return Object.keys(t).length ? { ...x, trad: t } : x;
  });
}
const CHAMPS = ['nom', 'detail', 'special'] as const;

/**
 * Lot de départ dans les deux langues : on équipe avec le lot de la langue choisie, et chaque élément
 * garde le texte de l'autre langue pour suivre le bouton FR / EN. Sans lot anglais, comme `equiperDuLot`.
 */
export function equiperDuLotBilingue(fr: string, en: string | undefined, c: Catalogue | null, l: Langue = 'fr') {
  const ici = equiperDuLot(l === 'en' && en ? en : fr, c, l === 'en' && en ? 'en' : 'fr');
  if (!en) return ici;
  const autre = l === 'en' ? equiperDuLot(fr, c, 'fr') : equiperDuLot(en, c, 'en');
  return { armes: jumeler(ici.armes, autre.armes, l), armures: jumeler(ici.armures, autre.armures, l), materiel: jumeler(ici.materiel, autre.materiel, l) };
}
