// Pions : le portrait d'un PJ posé sur le tableau Miro (capacité « pions »).
// Un pion est une image Miro dont les métadonnées désignent le personnage.
// L'état affiché suit la base : synchroniserPions() met l'image à jour quand l'état change.
import type { Image, Item } from '@mirohq/websdk-types';
import { estEtat, type Etat, type Visage } from '../core/portraits';
import type { Personnage } from '../data/equipage';

const CLE = 'sasPion';
const CLE_EQUIPAGES = 'sasEquipages';
export type MetaPion = { perso: string; etat: Etat };

export const dansMiro = (): boolean => typeof window !== 'undefined' && 'miro' in window && !!window.miro?.board;

/** Adresse absolue d'une image : Miro la télécharge depuis GitHub Pages. */
const urlAbsolue = (chemin: string): string => new URL(chemin, location.href).href;

/** Équipages qui jouent sur ce tableau (données d'app du tableau). */
export async function equipagesDuTableau(): Promise<string[]> {
  try {
    const l = await miro.board.getAppData(CLE_EQUIPAGES);
    return Array.isArray(l) ? l.filter((x): x is string => typeof x === 'string' && !!x) : [];
  } catch {
    return [];
  }
}

/** Ajoute un équipage au tableau (sans doublon) ; renvoie la nouvelle liste. */
export async function ajouterEquipageTableau(equipageId: string): Promise<string[]> {
  const l = await equipagesDuTableau();
  if (l.includes(equipageId)) return l;
  const nouvelle = [...l, equipageId];
  await miro.board.setAppData(CLE_EQUIPAGES, nouvelle);
  return nouvelle;
}

/** Métadonnées SAS// d'un élément du tableau, ou null si ce n'est pas un pion. */
export async function lirePion(item: Item): Promise<MetaPion | null> {
  if (item.type !== 'image') return null;
  try {
    const m = (await (item as Image).getMetadata(CLE)) as unknown as MetaPion | null;
    return m && typeof m.perso === 'string' && estEtat(m.etat) ? m : null;
  } catch {
    return null;
  }
}

async function pionsDuTableau(): Promise<{ img: Image; meta: MetaPion }[]> {
  const images = (await miro.board.get({ type: 'image' })) as Image[];
  const out: { img: Image; meta: MetaPion }[] = [];
  for (const img of images) {
    const meta = await lirePion(img);
    if (meta) out.push({ img, meta });
  }
  return out;
}

/** Pose le pion au centre de la vue ; s'il existe déjà, centre la vue dessus. */
export async function poserPion(p: Personnage, v: Visage): Promise<'cree' | 'existant'> {
  const existant = (await pionsDuTableau()).find((x) => x.meta.perso === p.id);
  if (existant) {
    await miro.board.viewport.zoomTo(existant.img);
    return 'existant';
  }
  const vp = await miro.board.viewport.get();
  const img = await miro.board.createImage({
    url: urlAbsolue(v.images[p.etat]),
    x: vp.x + vp.width / 2,
    y: vp.y + vp.height / 2,
    width: 128,
    title: p.nom,
  });
  await img.setMetadata(CLE, { perso: p.id, etat: p.etat });
  return 'cree';
}

async function changerImage(img: Image, meta: MetaPion, etat: Etat, v: Visage): Promise<void> {
  const url = urlAbsolue(v.images[etat]);
  try {
    img.url = url;
    await img.sync();
    await img.setMetadata(CLE, { ...meta, etat });
  } catch {
    // Repli : Miro refuse de changer l'adresse, on recrée l'image au même endroit.
    const { x, y, width, title } = img;
    const neuf = await miro.board.createImage({ url, x, y, width, title });
    await neuf.setMetadata(CLE, { ...meta, etat });
    await miro.board.remove(img);
  }
}

/** Met à jour l'image des pions dont l'état a changé dans la base. */
export async function synchroniserPions(persos: Personnage[], visages: Map<string, Visage>) {
  for (const { img, meta } of await pionsDuTableau()) {
    const p = persos.find((x) => x.id === meta.perso);
    const v = p && visages.get(p.visage);
    if (p && v && p.etat !== meta.etat) await changerImage(img, meta, p.etat, v);
  }
}

/** Appelle `rappel` quand l'utilisateur sélectionne un pion sur le tableau. */
export function surSelectionPion(rappel: (m: MetaPion) => void): void {
  miro.board.ui.on('selection:update', async ({ items }) => {
    if (items.length !== 1) return;
    const m = await lirePion(items[0]);
    if (m) rappel(m);
  });
}
