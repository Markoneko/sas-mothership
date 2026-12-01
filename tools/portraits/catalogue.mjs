// Génère le catalogue des portraits : vérifie les sources, les copie dans public/portraits/
// et écrit public/portraits/catalogue.json. Lancé avant `npm run dev` et `npm run build`.
// Convention : voir gestion_projet/glossaire.md et openspec (capacité « portraits »).
import { readFileSync, readdirSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const CLASSES = { ma: 'marine', sc: 'scientifique', an: 'androïde', ro: 'routier' };
export const GENRES = ['f', 'm', 'n'];
export const ETATS = ['normal', 'action', 'panique'];
export const LARGEUR = 128;
export const HAUTEUR = 197;

const NOM = /^(ma|sc|an|ro)-(f|m|n)-(\d{2})-(normal|action|panique)\.(jpg|png)$/;

/** Découpe un nom de fichier, ou renvoie null s'il ne suit pas la convention. */
export function parseName(file) {
  const m = NOM.exec(file);
  if (!m || m[3] === '00') return null;
  return { classe: m[1], genre: m[2], numero: m[3], etat: m[4], id: `${m[1]}-${m[2]}-${m[3]}` };
}

/** Largeur et hauteur d'un PNG ou d'un JPEG, lues dans l'en-tête. */
export function imageSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      // Marqueurs SOF (début d'image) : C0 à CF sauf C4, C8, CC
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  return null;
}

/**
 * Construit le catalogue à partir de fichiers { name, size }.
 * Lève une erreur listant tous les problèmes trouvés.
 */
export function buildCatalogue(files) {
  const erreurs = [];
  const visages = new Map();
  for (const { name, size } of files) {
    const p = parseName(name);
    if (!p) { erreurs.push(`${name} : nom hors convention (classe-genre-numéro-état.jpg)`); continue; }
    if (!size || size.width !== LARGEUR || size.height !== HAUTEUR) {
      erreurs.push(`${name} : ${size ? `${size.width}×${size.height}` : 'taille illisible'}, attendu ${LARGEUR}×${HAUTEUR}`);
      continue;
    }
    const v = visages.get(p.id) ?? { id: p.id, classe: CLASSES[p.classe], genre: p.genre, images: {} };
    if (v.images[p.etat]) erreurs.push(`${name} : état ${p.etat} en double pour ${p.id}`);
    v.images[p.etat] = `portraits/${name}`;
    visages.set(p.id, v);
  }
  for (const v of visages.values()) {
    for (const e of ETATS) if (!v.images[e]) erreurs.push(`${v.id} : état ${e} manquant`);
  }
  if (erreurs.length) throw new Error('Portraits invalides :\n- ' + erreurs.join('\n- '));
  return { visages: [...visages.values()].sort((a, b) => a.id.localeCompare(b.id)) };
}

function main() {
  const racine = resolve(fileURLToPath(import.meta.url), '../../..');
  const src = join(racine, 'assets/portraits/src');
  const out = join(racine, 'public/portraits');
  const noms = readdirSync(src).filter((f) => !f.startsWith('.'));
  const files = noms.map((name) => ({ name, size: imageSize(readFileSync(join(src, name))) }));
  const catalogue = buildCatalogue(files);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const n of noms) copyFileSync(join(src, n), join(out, n));
  writeFileSync(join(out, 'catalogue.json'), JSON.stringify(catalogue, null, 2) + '\n');
  console.log(`Catalogue : ${catalogue.visages.length} visages, ${noms.length} images`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
