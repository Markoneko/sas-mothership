// Équipages et création de PJ (capacité « equipage »). Sans Miro ni Firebase.
// Vocabulaire : gestion_projet/glossaire.md.
import type { Visage } from './portraits';

/** Une page de création renouvelle sa réservation de visage à ce rythme… */
export const BATTEMENT_MS = 20_000;
/** … et une réservation non renouvelée depuis ce délai est ignorée (page fermée brutalement). */
export const RESERVATION_MS = 60_000;

export type StatutEquipage = 'actif' | 'archive';

export interface Equipage {
  id: string;
  nom: string;
  statut: StatutEquipage;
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

/** Libellé d'un membre dans le menu de l'équipage : « Cpl. Davis (M.P.) ». */
export const libelleMembre = (p: { nom: string; initiale?: string; mort?: number }): string =>
  p.initiale ? `${nomListe(p)} (${[...p.initiale].join('.')}.)` : nomListe(p);

/** PJ encore visibles : un PJ supprimé disparaît de toutes les listes. */
export const visibles = <T extends { supprime?: boolean }>(pjs: T[]): T[] => pjs.filter((p) => !p.supprime);

/** Confirmation par le nom (supprimer, déclarer mort) : sans tenir compte des majuscules, accents ni espaces autour. */
export const nomConfirme = (saisi: string, nom: string): boolean => {
  const n = (x: string) => nettoyerNom(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return n(nom) !== '' && n(saisi) === n(nom);
};

/** Texte du bandeau : « SAS// Strasius // Nostromo », ou « // libre » sans équipage actif. */
export const titreBandeau = (pj: string, e: Pick<Equipage, 'nom' | 'statut'> | null | undefined): string =>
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

/** Nom d'équipage ou de PJ propre : espaces réduits, 40 caractères au plus. */
export const nettoyerNom = (saisi: string): string => saisi.replace(/\s+/g, ' ').trim().slice(0, 40);

/** La confirmation de la disparition d'un équipage : le nom exact, sans tenir compte des majuscules ni des espaces autour. */
export const confirmationDisparition = (saisi: string, nom: string): boolean =>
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
