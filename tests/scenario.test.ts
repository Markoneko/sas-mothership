import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../src/core/equipement';
import { ARMES_MAX, normaliserFiche } from '../src/core/fiche';
import {
  ajouterPiece, ajouterPnj, changerPnj, compter, coupPnj, degatsPnj, depuisModele, donnerPieces, horsCombat, jetPnj, noterDon, noterRevelation,
  perdrePnj, retirerPiece, revelerPiece, scenarioVide, soignerPnj, tirerSigne, trouverPiece, trouverPnj, validerScenario, type Modele, type Piece, type Scenario,
} from '../src/core/scenario';

const t2 = (s: string) => ({ fr: s, en: `${s} en` });
const cat: Catalogue = {
  armes: [{ id: 'revolver', nom: t2('Revolver'), cout: 1, portee: 'proche', degats: '1d10+1', coups: 6, blessure: t2('Balle'), special: t2(''), competence: '', aa: false }],
  armures: [{ id: 'gilet', nom: t2('Gilet'), cout: 1, pa: 5, rd: 0, lourde: false, o2: t2(''), special: t2('') }],
  objets: [{ id: 'lampe', nom: t2('Lampe'), cout: 1, description: t2('') }],
};
const bot = { nom: 'Bot', id: 'bot', genre: 'menace', court: '', combat: 45, instinct: 30, attaque: { nom: 'Bras', degats: '2d10' }, pv: 20, blessures: 2, pa: 10 };
const fichier = () => ({
  scenario: 'Essai',
  chapitres: [
    { id: 'c1', titre: 'Un', lieu: 'Quai', pnj: [{ id: 'vance', nom: 'Dr Vance', genre: 'pnj', court: 'Fatigué', pv: 10, blessures: 1, pa: 0 }, { ...bot, id: 'b1', nom: 'Bot 1', modele: 'bot' }],
      materiel: [{ lieu: 'Sas', dotation: true, pieces: [{ id: 'x1', nom: 'Prototype X', vu: 'Boîtier scellé', note: 'explose' }, { id: 'x2', ref: 'revolver', munitions: 2 }] }] },
    { id: 'c2', titre: 'Deux' },
  ],
  modeles: [{ ...bot, signes: [{ max: 49, texte: 'Rouillé', pa: 0 }, { max: 98, texte: 'Muet' }, { max: 99, texte: 'Scie', attaque: { nom: 'Scie', degats: '3d10' } }] }],
});
const charger = (): Scenario => { const s = validerScenario(fichier(), cat); if (typeof s === 'string') throw new Error(s); return s; };
const refus = (change: (f: any) => void, c: Catalogue | null = cat) => { const f = JSON.parse(JSON.stringify(fichier())); change(f); return validerScenario(f, c); };
const fiche = () => normaliserFiche({ nom: 'Kowalski', visage: 'ma-m-01', armures: [] });

describe('fichier de scénario', () => {
  it('charge les chapitres, PNJ et objets', () => {
    const s = charger();
    expect(compter(s)).toEqual({ c: 2, p: 2, o: 2 });
    expect(trouverPnj(s, 'b1')).toMatchObject({ pv: 20, pvMax: 20, blessures: 0, blessuresMax: 2, pa: 10, paMax: 10 });
    expect(trouverPnj(s, 'vance')).not.toHaveProperty('combat');
  });
  it('dit où est l’erreur', () => {
    expect(refus((f) => { delete f.chapitres[0].pnj[0].nom; })).toMatch(/Chapitre 1, PNJ 1 : « nom »/);
    expect(refus((f) => { f.chapitres[0].pnj[1].attaque.degats = 'fort'; })).toMatch(/Bot 1.*attaque/);
    expect(refus((f) => { f.chapitres[0].pnj[1].modele = 'rien'; })).toMatch(/modèle « rien » inconnu/);
    expect(refus((f) => { f.chapitres[0].materiel[0].pieces[1].ref = 'rien'; })).toMatch(/pas dans le catalogue/);
    expect(refus((f) => { f.chapitres[0].materiel[0].pieces[1].vu = 'Truc'; })).toMatch(/nom neutre/);
    expect(refus((f) => { f.chapitres[0].materiel[0].pieces[0].id = 'x2'; })).toMatch(/en double/);
    expect(refus((f) => { f.modeles[0].signes.pop(); })).toMatch(/« max » 99/);
    expect(refus(() => undefined, null)).toMatch(/importe d’abord le catalogue/);
    for (const x of [null, [], {}, { scenario: 'a', chapitres: [] }, { scenario: 'a', chapitres: [3] }]) expect(typeof validerScenario(x, cat)).toBe('string');
  });
});

describe('PNJ et menaces', () => {
  const b1 = () => trouverPnj(charger(), 'b1')!;
  it('perd des PV, gagne une blessure, puis hors de combat', () => {
    expect(perdrePnj(b1(), 5).pv).toBe(15);
    expect(perdrePnj(b1(), 23)).toMatchObject({ pv: 17, blessures: 1 });
    const v = { ...trouverPnj(charger(), 'vance')!, pv: 3 };
    expect(horsCombat(perdrePnj(v, 5))).toBe(true);
    expect(horsCombat(perdrePnj(b1(), 100))).toBe(true);
    expect(soignerPnj(perdrePnj(v, 5))).toMatchObject({ pv: 1, blessures: 0 });
  });
  it('compte l’armure comme pour un PJ', () => {
    expect(coupPnj(b1(), 9)).toBeNull();
    expect(coupPnj(b1(), 14)).toMatchObject({ pv: 16, pa: 0, paMax: 10 });
    expect(coupPnj(b1(), 4, true)).toMatchObject({ pv: 16, pa: 0 });
  });
  it('tire un signe et applique ses effets', () => {
    const m = charger().modeles[0];
    expect(tirerSigne(b1(), m, () => 0)).toMatchObject({ signe: 'Rouillé', pa: 0, paMax: 0 });
    expect(tirerSigne(b1(), m, () => 99).attaque?.nom).toBe('Scie');
    // Nouveau signe : les effets du précédent s'en vont, une armure détruite le reste.
    expect(tirerSigne(tirerSigne(b1(), m, () => 99), m, () => 60).attaque?.nom).toBe('Bras');
    expect(tirerSigne(coupPnj(b1(), 14)!, m, () => 60)).toMatchObject({ pa: 0, paMax: 10 });
  });
  it('ajoute une menace depuis un modèle, numérotée', () => {
    const s = charger();
    const n = depuisModele(s.modeles[0] as Modele, s.chapitres[0], 'm-1', () => 60);
    expect(n).toMatchObject({ id: 'm-1', nom: 'Bot 2', modele: 'bot', signe: 'Muet' });
    expect(n).not.toHaveProperty('signes');
  });
  it('ajoute, change et supprime une fiche, même sans scénario', () => {
    const s = ajouterPnj(scenarioVide(), 'libre', { ...b1(), id: 'n1', nom: 'Dr Vance' });
    expect(trouverPnj(changerPnj(s, 'n1', (p) => ({ ...p, pv: 4 })), 'n1')?.pv).toBe(4);
    expect(trouverPnj(changerPnj(s, 'n1', () => null), 'n1')).toBeUndefined();
  });
  it('lance Combat et les dégâts, sans stress', () => {
    expect(jetPnj(b1(), 'combat', 'normal', () => 30)).toMatchObject({ ok: true, cible: 45, panique: false });
    const des = [80, 20];
    expect(jetPnj(b1(), 'combat', 'avantage', () => des.shift()!)).toMatchObject({ n: 20, ok: true, des: [80, 20] });
    expect(degatsPnj(b1(), () => 6)).toMatchObject({ valeur: 12, type: 'degats' });
    expect(degatsPnj(trouverPnj(charger(), 'vance')!)).toBeNull();
  });
});

describe('matériel', () => {
  const x1 = (): Piece => trouverPiece(charger(), 'x1')!, x2 = (): Piece => trouverPiece(charger(), 'x2')!;
  it('donne une arme du catalogue avec ses règles', () => {
    const { modif, refuses } = donnerPieces(fiche(), [x2()], cat, []);
    expect(refuses).toEqual([]);
    expect(modif.armes[0]).toMatchObject({ nom: 'Revolver', degats: '1d10+1', munitions: 2, max: 6 });
    expect(modif.recu).toEqual(['Revolver']);
  });
  it('donne le nom neutre, sans le vrai nom ni le texte vert', () => {
    const { modif } = donnerPieces(fiche(), [x1()], cat, []);
    expect(modif.recu).toEqual(['Boîtier scellé']);
    expect(JSON.stringify(modif)).not.toMatch(/Prototype|explose/);
  });
  it('donne le nom seul, puis le texte vert', () => {
    const f = { ...fiche(), ...donnerPieces(fiche(), [x1()], cat, []).modif, recu: [] };
    f.materiel[0].nom = 'Ma boîte';
    const a = { ...f, ...revelerPiece(f, x1(), cat, false, false) };
    expect(a.materiel[0].nom).toBe('Prototype X');
    expect(a.recu).toEqual(['Boîtier scellé = Prototype X']);
    expect(JSON.stringify(a)).not.toMatch(/explose/);
    const b = revelerPiece({ ...a, recu: [] }, x1(), cat, true, true, 5);
    expect(b.journal[0]).toEqual({ texte: 'Prototype X : explose', heure: 5 });
    expect(b.recu).toEqual(['Prototype X (explose)']);
  });
  it('un objet déjà révélé arrive avec son vrai nom', () => {
    const s = noterRevelation(noterDon(noterDon(charger(), 'x1', 'p1'), 'x1', 'p1'), 'x1', false);
    expect(s).toMatchObject({ donnes: { x1: ['p1'] }, reveles: ['x1'], notes: [] });
    expect(donnerPieces(fiche(), [x1()], cat, s.reveles).modif.materiel[0].nom).toBe('Prototype X');
  });
  it('signale un PJ sans place', () => {
    const f = fiche();
    f.armes = Array.from({ length: ARMES_MAX }, () => ({ nom: 'A', degats: '1', competence: '', munitions: 0, max: 0 }));
    const { modif, refuses } = donnerPieces(f, [x2(), x1()], cat, []);
    expect(refuses.map((p) => p.id)).toEqual(['x2']);
    expect(modif.recu).toEqual(['Boîtier scellé']);
  });
  it('ajoute et retire un objet créé à la main', () => {
    const s = noterDon(ajouterPiece(charger(), 'c1', { id: 'a-1', nom: 'Carte' }), 'a-1', 'p1');
    expect(s.chapitres[0].materiel[0]).toMatchObject({ lieu: '', pieces: [{ id: 'a-1' }] });
    const r = retirerPiece(s, 'a-1');
    expect(r.chapitres[0].materiel).toHaveLength(1);
    expect(r.donnes).toEqual({});
  });
});
