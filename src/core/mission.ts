// Missions et création de PJ (capacité « mission »). Sans Miro ni Firebase.
// Vocabulaire : gestion_projet/glossaire.md.
import type { Visage } from './portraits';

/** Une page de création renouvelle sa réservation de visage à ce rythme… */
export const BATTEMENT_MS = 20_000;
/** … et une réservation non renouvelée depuis ce délai est ignorée (page fermée brutalement). */
export const RESERVATION_MS = 60_000;

export type StatutMission = 'actif' | 'archive';

export interface Mission {
  id: string;
  nom: string;
  statut: StatutMission;
}

/** Réservation d'un visage : `pris` une fois le PJ créé, sinon réservé pendant la création. */
export interface Reservation {
  personnage: string;
  /** Dernier renouvellement, en millisecondes. */
  reserve: number;
  pris: boolean;
}

/** Le visage est-il proposé au joueur qui crée le PJ `moi` ? */
export function visageLibre(r: Reservation | undefined, maintenant: number, moi: string): boolean {
  if (!r) return true;
  if (r.pris) return false;
  if (r.personnage === moi) return true;
  return maintenant - r.reserve >= RESERVATION_MS;
}

/** Visages du catalogue à jour encore libres pour `moi`, dans l'ordre du catalogue. */
export function visagesLibres(
  catalogue: Visage[], reservations: Map<string, Reservation>, maintenant: number, moi: string,
): Visage[] {
  return catalogue.filter((v) => visageLibre(reservations.get(v.id), maintenant, moi));
}

/** Initiales du joueur : 1 à 3 lettres en majuscules (« m.p » → « MP »), vide si rien d'utilisable. */
export function normaliserInitiale(saisi: string): string {
  return (saisi.match(/\p{L}/gu) ?? []).slice(0, 3).join('').toUpperCase();
}

/** Nom d'un PJ dans les listes : « † Cpl. Davis » s'il est mort (mémorial). */
export const nomListe = (p: { nom: string; mort?: number }): string => (p.mort ? `† ${p.nom}` : p.nom);

/** Libellé d'un membre dans le menu de la mission : « Cpl. Davis (M.P.) ». */
export const libelleMembre = (p: { nom: string; initiale?: string; mort?: number }): string =>
  p.initiale ? `${nomListe(p)} (${[...p.initiale].join('.')}.)` : nomListe(p);

/** PJ encore visibles : un PJ supprimé disparaît de toutes les listes. */
export const visibles = <T extends { supprime?: boolean }>(pjs: T[]): T[] => pjs.filter((p) => !p.supprime);

/** Confirmation par le nom (supprimer, déclarer mort) : sans tenir compte des majuscules, accents ni espaces autour. */
export const nomConfirme = (saisi: string, nom: string): boolean => {
  const n = (x: string) => nettoyerNom(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return n(nom) !== '' && n(saisi) === n(nom);
};

/** Texte du bandeau : « SAS// Strasius // Nostromo », ou « // libre » sans mission en cours. */
export const titreBandeau = (pj: string, e: Pick<Mission, 'nom' | 'statut'> | null | undefined): string =>
  `SAS// ${pj} // ${e && e.statut === 'actif' ? e.nom : 'libre'}`;

/** Identifiant d'un PJ dans un lien collé (`…mobile.html?pj=<id>`), ou l'identifiant seul ; `null` sinon. */
export function idDepuisLien(colle: string): string | null {
  const t = colle.trim();
  try {
    const id = new URL(t).searchParams.get('pj');
    if (id) return id;
  } catch { /* pas une adresse */ }
  return /^[A-Za-z0-9]{10,40}$/.test(t) ? t : null;
}

/** Lien du badge d'un joueur, à côté de la page courante. */
export const lienBadge = (joueurId: string, page: string): string =>
  new URL(`mobile.html?j=${encodeURIComponent(joueurId)}`, page).href;

/** Nom de mission ou de PJ propre : espaces réduits, 40 caractères au plus. */
export const nettoyerNom = (saisi: string): string => saisi.replace(/\s+/g, ' ').trim().slice(0, 40);

/** La confirmation de la disparition d'une mission : le nom exact, sans tenir compte des majuscules ni des espaces autour. */
export const confirmationFin = (saisi: string, nom: string): boolean =>
  nettoyerNom(saisi).toLowerCase() === nettoyerNom(nom).toLowerCase() && nettoyerNom(nom) !== '';

/** Ce qu'il manque pour créer le PJ ; liste vide si tout est prêt. */
export function manquesCreation(c: { nom: string; initiale: string; visage: string; motSecurite: string }): string[] {
  const manques: string[] = [];
  if (!nettoyerNom(c.nom)) manques.push('nom du PJ');
  if (!normaliserInitiale(c.initiale)) manques.push('initiale du joueur');
  if (!c.visage) manques.push('portrait');
  if (!c.motSecurite.trim()) manques.push('mot de sécurité');
  return manques;
}

/** Lien privé vers la fiche téléphone d'un PJ, à côté de la page courante. */
export const lienTelephone = (persoId: string, page: string): string =>
  new URL(`mobile.html?pj=${encodeURIComponent(persoId)}`, page).href;

// ---------- Rôles : joueur, Warden (proposition mission-et-warden) ----------

/** Identifiant d'un badge dans un lien collé (`…mobile.html?j=<id>`), ou l'identifiant seul ; `null` sinon. */
export function idBadgeDepuisLien(colle: string): string | null {
  const t = colle.trim();
  try {
    const id = new URL(t).searchParams.get('j');
    if (id) return id;
  } catch { /* pas une adresse */ }
  return /^[A-Za-z0-9]{10,40}$/.test(t) ? t : null;
}

/** Longueur minimale du mot de passe Warden. */
export const MOT_WARDEN_MIN = 6;
/** Longueur minimale du mot de passe d'un joueur (décision de Marko, 20 déc. : badge + mot de passe). */
export const MOT_JOUEUR_MIN = 4;

/**
 * Clé du nom de joueur, pour la connexion : sans majuscules, accents ni ponctuation (« Marko P. » → « marko-p »).
 * Deux joueurs ne peuvent pas avoir la même clé.
 */
export const cleNomJoueur = (nom: string): string =>
  nettoyerNom(nom).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Empreinte SHA-256 (hexadécimal) d'un mot de passe salé (Warden ou joueur) : seule l'empreinte est gardée, jamais le mot. */
export async function empreinte(mot: string, sel: string): Promise<string> {
  const octets = new TextEncoder().encode(`${sel}:${mot.trim()}`);
  const h = await crypto.subtle.digest('SHA-256', octets);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** PJ montrés dans le Comlink : tous pour le Warden ; pour un joueur, les siens seulement. */
export function pjsDuComlink<T extends { joueur: string; supprime?: boolean }>(pjs: T[], joueurId: string, warden: boolean): T[] {
  return visibles(pjs).filter((p) => warden || (!!joueurId && p.joueur === joueurId));
}

/** Un PJ prétiré (sans joueur) revient au premier badge qui l'ouvre. */
export const recuperable = (p: { joueur: string; supprime?: boolean }, joueurId: string): boolean =>
  !p.joueur && !!joueurId && !p.supprime;

/**
 * La mission du tableau : `chargement` tant qu'on ne sait pas, `aucune` si le tableau n'en a pas
 * ou si elle n'existe plus dans la base (base vidée), `terminee` ou `en-cours`.
 */
export function etatMissionTableau(
  idTableau: string | null | undefined, m: Pick<Mission, 'statut'> | null | undefined,
): 'chargement' | 'aucune' | 'terminee' | 'en-cours' {
  if (idTableau === undefined) return 'chargement';
  if (!idTableau || m === null) return 'aucune';
  if (m === undefined) return 'chargement';
  return m.statut === 'archive' ? 'terminee' : 'en-cours';
}
