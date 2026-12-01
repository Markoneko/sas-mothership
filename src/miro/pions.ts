// Pions : le portrait d'un PJ posé sur le tableau Miro (capacité « pions »).
// Un pion est une image Miro qui porte en métadonnées l'identifiant du visage et son état.
import type { Image, Item } from '@mirohq/websdk-types';
import { estEtat, type Etat, type Visage } from '../core/portraits';

const CLE = 'sasPion';
type MetaPion = { visage: string; etat: Etat };

export const dansMiro = (): boolean => typeof window !== 'undefined' && 'miro' in window && !!window.miro?.board;

/** Adresse absolue d'une image : Miro la télécharge depuis GitHub Pages. */
const urlAbsolue = (chemin: string): string => new URL(chemin, location.href).href;

/** Lit les métadonnées SAS// d'un élément du tableau, ou null si ce n'est pas un pion. */
export async function lirePion(item: Item): Promise<MetaPion | null> {
  if (item.type !== 'image') return null;
  try {
    const m = (await (item as Image).getMetadata(CLE)) as unknown as MetaPion | null;
    return m && typeof m.visage === 'string' && estEtat(m.etat) ? m : null;
  } catch {
    return null;
  }
}

async function trouverPion(visageId: string): Promise<Image | null> {
  const images = (await miro.board.get({ type: 'image' })) as Image[];
  for (const img of images) {
    const m = await lirePion(img);
    if (m?.visage === visageId) return img;
  }
  return null;
}

/** Pose le pion au centre de la vue ; s'il existe déjà, centre la vue dessus. */
export async function poserPion(v: Visage, etat: Etat): Promise<'cree' | 'existant'> {
  const existant = await trouverPion(v.id);
  if (existant) {
    await miro.board.viewport.zoomTo(existant);
    return 'existant';
  }
  const vp = await miro.board.viewport.get();
  const img = await miro.board.createImage({
    url: urlAbsolue(v.images[etat]),
    x: vp.x + vp.width / 2,
    y: vp.y + vp.height / 2,
    width: 128,
    title: v.id,
  });
  await img.setMetadata(CLE, { visage: v.id, etat });
  return 'cree';
}

/** Change l'image du pion d'un visage, sans le déplacer. Sans pion posé : ne fait rien. */
export async function majPion(v: Visage, etat: Etat): Promise<void> {
  const img = await trouverPion(v.id);
  if (!img) return;
  try {
    img.url = urlAbsolue(v.images[etat]);
    await img.sync();
    await img.setMetadata(CLE, { visage: v.id, etat });
  } catch {
    // Repli : Miro refuse de changer l'adresse, on recrée l'image au même endroit.
    const { x, y, width } = img;
    const neuf = await miro.board.createImage({ url: urlAbsolue(v.images[etat]), x, y, width, title: v.id });
    await neuf.setMetadata(CLE, { visage: v.id, etat });
    await miro.board.remove(img);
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
