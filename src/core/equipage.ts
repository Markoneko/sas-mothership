// Équipages et création de PJ (capacité « equipage »). Sans Miro ni Firebase.
// Vocabulaire : gestion_projet/glossaire.md.
import type { Visage } from './portraits';

/** Lettres des codes d'équipage : sans I ni O, qu'on confond avec 1 et 0. */
export const LETTRES_CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
export const LONGUEUR_CODE = 6;

/** Une page de création renouvelle sa réservation de visage à ce rythme… */
export const BATTEMENT_MS = 20_000;
/** … et une réservation non renouvelée depuis ce délai est ignorée (page fermée brutalement). */
export const RESERVATION_MS = 60_000;

export type StatutEquipage = 'actif' | 'archive';

export interface Equipage {
  id: string;
  nom: string;
  code: string;
  statut: StatutEquipage;
}

/** Réservation d'un visage : `pris` une fois le PJ créé, sinon réservé pendant la création. */
export interface Reservation {
  personnage: string;
  /** Dernier renouvellement, en millisecondes. */
  reserve: number;
  pris: boolean;
}

/** Tire un code d'équipage au hasard. `hasard` renvoie un nombre dans [0, 1[. */
export function genererCode(hasard: () => number = Math.random): string {
  let code = '';
  for (let i = 0; i < LONGUEUR_CODE; i++) code += LETTRES_CODE[Math.floor(hasard() * LETTRES_CODE.length)];
  return code;
}

/** Code tapé par un joueur, remis en forme ; `null` s'il ne peut pas être un code. */
export function normaliserCode(saisi: string): string | null {
  const c = saisi.replace(/\s+/g, '').toUpperCase();
  return new RegExp(`^[${LETTRES_CODE}]{${LONGUEUR_CODE}}$`).test(c) ? c : null;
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

/** Libellé d'un membre dans le menu de l'équipage : « Cpl. Davis (M.P.) ». */
export const libelleMembre = (p: { nom: string; initiale?: string }): string =>
  p.initiale ? `${p.nom} (${[...p.initiale].join('.')}.)` : p.nom;

/** Texte de la barre du haut. */
export const titreBarre = (e: Pick<Equipage, 'nom'> | null | undefined): string =>
  e ? `SAS// ${e.nom}` : 'SAS// — sans équipage';

/** Nom d'équipage ou de PJ propre : espaces réduits, 40 caractères au plus. */
export const nettoyerNom = (saisi: string): string => saisi.replace(/\s+/g, ' ').trim().slice(0, 40);

/** La confirmation de la mort d'un équipage : le nom exact, sans tenir compte des majuscules ni des espaces autour. */
export const confirmationMort = (saisi: string, nom: string): boolean =>
  nettoyerNom(saisi).toLowerCase() === nettoyerNom(nom).toLowerCase() && nettoyerNom(nom) !== '';

/** Ce qu'il manque pour créer le PJ ; liste vide si tout est prêt. */
export function manquesCreation(c: {
  nom: string; initiale: string; visage: string; motSecurite: string; nomEquipage?: string;
}): string[] {
  const manques: string[] = [];
  if (!nettoyerNom(c.nom)) manques.push('nom du PJ');
  if (!normaliserInitiale(c.initiale)) manques.push('initiale du joueur');
  if (!c.visage) manques.push('portrait');
  if (!c.motSecurite.trim()) manques.push('mot de sécurité');
  if (c.nomEquipage !== undefined && !nettoyerNom(c.nomEquipage)) manques.push('nom de l’équipage');
  return manques;
}

/** Lien privé vers la fiche téléphone d'un PJ, à côté de la page courante. */
export const lienTelephone = (persoId: string, page: string): string =>
  new URL(`mobile.html?pj=${encodeURIComponent(persoId)}`, page).href;
