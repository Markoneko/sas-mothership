// Résultat d'un jet affiché quelques secondes sous le pion du PJ (proposition jet-libre, option C).
// Chaque navigateur ouvert sur le tableau suit les PJ : pour ne poser qu'une bulle par jet,
// on attend un court instant au hasard puis on vérifie qu'aucune bulle n'existe déjà pour ce jet.
import type { Text } from '@mirohq/websdk-types';
import type { Jet } from '../core/rules';
import type { Personnage } from '../data/mission';
import { verdict } from '../ui/Console';
import { nomCarac, t, langueActuelle } from '../ui/langue';
import { pionsDuTableau } from './pions';

const CLE = 'sasJet';
const DUREE_MS = 6_000;
/** Un jet plus vieux que ça (ouverture du tableau, retour de veille) n'est pas annoncé. */
const FRAIS_MS = 15_000;
const derniers = new Map<string, number>();

/** Les 3 lignes de la bulle (recette R7) : nom, jet, résultat. */
export function texteBulle(p: Pick<Personnage, 'nom'>, j: Jet, l = langueActuelle()): [string, string, string] {
  if (j.type === 'des' || j.type === 'degats') return [p.nom, j.formule ?? j.nom, `= ${j.valeur}`];
  if (j.type === 'blessure') return [p.nom, `${t(l, 'blBlessure')} · d10 ${j.n}`, verdict(l, j)];
  const nom = j.type === 'panique' ? (l === 'en' ? 'Panic' : 'Panique') : j.cle ? nomCarac(l, j.cle) : j.nom;
  const contre = j.type === 'panique' ? `${t(l, 'stress').toLowerCase()} ${j.cible}` : String(j.cible);
  return [p.nom, `${nom} ${String(j.n).padStart(2, '0')} / ${contre}`, verdict(l, j)];
}

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Appelé à chaque mise à jour des PJ suivis : annonce les jets tout juste faits. */
export async function annoncerJets(persos: Personnage[], maintenant = Date.now()): Promise<void> {
  for (const p of persos) {
    const j = p.jets[0];
    if (!j) continue;
    const avant = derniers.get(p.id);
    derniers.set(p.id, j.heure);
    if (avant === undefined || j.heure <= avant || maintenant - j.heure > FRAIS_MS) continue;
    await poserBulle(p, j).catch(() => undefined);
  }
}

async function poserBulle(p: Personnage, j: Jet) {
  const id = `${p.id}:${j.heure}`;
  await new Promise((r) => setTimeout(r, Math.random() * 800));
  const textes = (await miro.board.get({ type: 'text' })) as Text[];
  for (const x of textes) {
    const m = (await x.getMetadata(CLE).catch(() => null)) as unknown as { id: string; fin: number } | null;
    if (!m) continue;
    if (m.id === id) return;
    // Ménage : une bulle oubliée (navigateur fermé avant la fin) disparaît.
    if (m.fin < Date.now() - DUREE_MS) await miro.board.remove(x).catch(() => undefined);
  }
  const pion = (await pionsDuTableau()).find((x) => x.meta.perso === p.id)?.img;
  if (!pion) return;
  // Collée sous le pion, de sa largeur, sur 3 lignes.
  const bulle = await miro.board.createText({
    content: texteBulle(p, j).map((x) => `<p>${echapper(x)}</p>`).join(''),
    x: pion.x,
    y: pion.y + pion.height / 2 + 30,
    width: pion.width,
    style: { color: '#ffb62e', fillColor: '#0b0d0a', fontSize: 12, textAlign: 'center' },
  });
  bulle.y = pion.y + pion.height / 2 + bulle.height / 2;
  await bulle.sync().catch(() => undefined);
  await bulle.setMetadata(CLE, { id, fin: Date.now() + DUREE_MS });
  setTimeout(() => { miro.board.remove(bulle).catch(() => undefined); }, DUREE_MS);
}
