// Catalogue des portraits (généré par tools/portraits/catalogue.mjs). Sans Miro ni Firebase.

export const ETATS = ['normal', 'action', 'panique'] as const;
export type Etat = (typeof ETATS)[number];

export const ETAT_LIBELLE: Record<Etat, string> = { normal: 'Normal', action: 'Action', panique: 'Panique' };

export interface Visage {
  /** classe-genre-numéro, par ex. `sc-f-01` */
  id: string;
  classe: string;
  genre: 'f' | 'm' | 'n';
  /** Chemins relatifs à la page, par état. */
  images: Record<Etat, string>;
}

export interface Catalogue {
  visages: Visage[];
}

export const estEtat = (v: unknown): v is Etat => typeof v === 'string' && (ETATS as readonly string[]).includes(v);

/** Libellé lisible d'un visage : « Scientifique F 01 ». */
export function libelle(v: Visage): string {
  const [, , num] = v.id.split('-');
  return `${v.classe.charAt(0).toUpperCase()}${v.classe.slice(1)} ${v.genre.toUpperCase()} ${num}`;
}

/** Visages du catalogue qui n'ont encore aucun personnage dans la partie, dans l'ordre du catalogue. */
export function visagesManquants(catalogue: Visage[], personnages: { visage: string }[]): Visage[] {
  const pris = new Set(personnages.map((p) => p.visage));
  return catalogue.filter((v) => !pris.has(v.id));
}

export async function chargerCatalogue(base: string = location.href): Promise<Catalogue> {
  const r = await fetch(new URL('portraits/catalogue.json', base));
  if (!r.ok) throw new Error(`Catalogue introuvable (${r.status})`);
  return r.json();
}
