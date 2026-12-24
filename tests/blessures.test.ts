// Tests de la capacité « blessures » : un test par scénario de la spec. Table neutre, sans le texte du livre.
import { describe, expect, it } from 'vitest';
import {
  TYPES_BLESSURE, blessureAffichee, desavantageDe, encaisser, guerirBlessure, lancerMort, saigner, soigner, texteMort, tirerBlessure,
  validerFichierPanique, type LigneBlessure, type TablesBlessures,
} from '../src/core/blessures';
import { normaliserFiche, type Armure, type Fiche } from '../src/core/fiche';
import { paniqueAFaire } from '../src/core/rules';

const fiche = (modif: Partial<Fiche> = {}): Fiche => ({
  ...normaliserFiche({ nom: 'Test', visage: 'sc-f-01', pv: 12, pvMax: 18, blessures: 0, blessuresMax: 3 }),
  stats: { force: 40, vitesse: 30, intellect: 30, combat: 30 },
  sauvegardes: { mental: 30, peur: 34, corps: 45 },
  ...modif,
});
const armure = (pa: number, rd = 0): Armure => ({ nom: 'Armure', pa, rd, lourde: false, o2: '', special: '', porte: true, detruite: false });
const des = (...n: number[]) => () => n.shift()!;
const panique = Array.from({ length: 20 }, (_, i) => ({ texte: `Effet ${i + 1}` }));
const colonne = (id: string, special: Record<number, Partial<LigneBlessure>> = {}) => ({
  id, nom: { fr: id, en: `${id} en` }, exemple: { fr: 'ex', en: 'ex' },
  lignes: Array.from({ length: 10 }, (_, i) => ({ texte: `${id} ${i}`, en: `${id} ${i} en`, ...special[i] })),
});
const fichier = () => ({
  panique,
  blessures: TYPES_BLESSURE.map((id) => colonne(id, id === 'contondant'
    ? { 4: { garde: true, desavantage: ['vitesse'] }, 7: { garde: true, desavantage: ['tout'] } }
    : id === 'hemorragie' ? { 4: { garde: true, saignement: 2 }, 5: { saignement: 3 } }
      : id === 'feu' ? { 0: { stress: '1d5' }, 1: { garde: true, stressMin: 1 }, 5: { corps: '-2d10' } }
        : id === 'carnage' ? { 4: { force: '-1d10' }, 9: { mortImmediate: true } } : {})),
  mort: [{ max: 2, texte: 'Mourant : {1d5} rounds.', en: 'Dying: {1d5} rounds.' }, { max: 9, texte: 'Mort.' }],
});
const lu = validerFichierPanique(fichier());
if (typeof lu === 'string') throw new Error(lu);
const T: TablesBlessures = lu.blessures!;

describe('fichier « panique et blessures »', () => {
  it('accepte le fichier complet et l’ancienne liste de 20 effets', () => {
    expect(T.types).toHaveLength(5);
    expect(validerFichierPanique(panique)).toEqual({ panique });
  });
  it.each([
    ['19 effets', { ...fichier(), panique: panique.slice(1) }, '20 entrées'],
    ['4 types', { ...fichier(), blessures: fichier().blessures.slice(1) }, '5 types'],
    ['9 lignes', { ...fichier(), blessures: fichier().blessures.map((c) => ({ ...c, lignes: c.lignes.slice(1) })) }, '10 lignes'],
    ['désavantage inconnu', { ...fichier(), blessures: [colonne('contondant', { 2: { desavantage: ['chance' as never] } }), ...fichier().blessures.slice(1)] }, 'ligne 2'],
    ['jet de mort absent', { ...fichier(), mort: undefined }, 'Jet de mort'],
    ['jet de mort incomplet', { ...fichier(), mort: [{ max: 5, texte: 'x' }] }, 'dernier « max »'],
    ['texte', 'bonjour', 'doit contenir'],
  ])('refuse : %s', (_, x, message) => { expect(validerFichierPanique(x)).toContain(message); });
});

describe('dégâts et armure', () => {
  it('sans armure', () => { expect(encaisser(fiche(), 5).modif).toMatchObject({ pv: 7, blessures: 0, aTirer: 0 }); });
  it('« sans armure » (chute) : tout passe, l\'armure reste intacte', () => {
    const r = encaisser(fiche({ armures: [armure(10, 3)] }), 5, 'sansArmure');
    expect(r).toMatchObject({ arret: false, armureDetruite: false, perdus: 5, modif: { pv: 7 } });
    expect(r.modif.armures).toBeUndefined();
  });
  it('coup sous les PA : arrêté', () => { expect(encaisser(fiche({ armures: [armure(3)] }), 2)).toMatchObject({ arret: true, modif: {} }); });
  it('coup égal aux PA : armure détruite, aucun PV perdu', () => {
    const r = encaisser(fiche({ armures: [armure(3)] }), 3);
    expect(r.modif.pv).toBe(12);
    expect(r.modif.armures![0].detruite).toBe(true);
  });
  it('coup au-dessus des PA : armure détruite, le reste passe', () => {
    const r = encaisser(fiche({ armures: [armure(3)] }), 5);
    expect(r).toMatchObject({ armureDetruite: true, perdus: 2 });
    expect(r.modif.pv).toBe(10);
  });
  it('anti-armure : détruite et tout passe', () => {
    const r = encaisser(fiche({ armures: [armure(3)] }), 5, 'aa');
    expect(r.modif.pv).toBe(7);
    expect(r.modif.armures![0].detruite).toBe(true);
  });
  it('la réduction passe avant les PA ; une armure détruite ou non portée ne protège plus', () => {
    expect(encaisser(fiche({ armures: [armure(10, 3)] }), 12).arret).toBe(true);
    expect(encaisser(fiche({ armures: [{ ...armure(10), detruite: true }, { ...armure(5), porte: false }] }), 4).modif.pv).toBe(8);
  });
});

describe('blessure à 0 PV', () => {
  it('dégâts reportés', () => { expect(encaisser(fiche({ pv: 4 }), 6).modif).toMatchObject({ pv: 16, blessures: 1, aTirer: 1 }); });
  it('pile à 0 : une blessure et PV au maximum', () => { expect(encaisser(fiche({ pv: 4 }), 4).modif).toMatchObject({ pv: 18, blessures: 1 }); });
  it('un coup énorme donne plusieurs blessures ; au maximum, 0 PV', () => {
    expect(encaisser(fiche({ pv: 4 }), 25).modif).toMatchObject({ pv: 15, blessures: 2, aTirer: 2 });
    expect(encaisser(fiche({ pv: 4 }), 90).modif).toMatchObject({ pv: 0, blessures: 3, aTirer: 3 });
  });
  it('fiche sans PV maximum : pas de boucle', () => { expect(encaisser(fiche({ pv: 0, pvMax: 0 }), 10).modif).toMatchObject({ pv: 0, blessures: 1 }); });
});

describe('tirer la blessure', () => {
  it('[+] garde le pire, [–] le plus doux ; le d10 se lit de 0 à 9', () => {
    expect(tirerBlessure(fiche({ aTirer: 1 }), T, 'balle', 'pire', des(3, 7)).jets[0]).toMatchObject({ type: 'blessure', n: 7, des: [3, 7] });
    expect(tirerBlessure(fiche({ aTirer: 1 }), T, 'balle', 'doux', des(3, 7)).jets[0].n).toBe(3);
    expect(tirerBlessure(fiche({ aTirer: 2 }), T, 'balle', 'normal', des(10))).toMatchObject({ aTirer: 1, jets: [{ n: 0 }] });
  });
  it('séquelle durable gardée, une seule fois ; blessure passagère non', () => {
    const r = tirerBlessure(fiche(), T, 'contondant', 'normal', des(4));
    expect(r.conditions).toEqual(['contondant 4']);
    expect(tirerBlessure(fiche({ conditions: r.conditions }), T, 'contondant', 'normal', des(4)).conditions).toBeUndefined();
    expect(tirerBlessure(fiche(), T, 'contondant', 'normal', des(2)).conditions).toBeUndefined();
  });
  it('stress, stress minimum, Force et Corps', () => {
    expect(tirerBlessure(fiche({ stress: 18 }), T, 'feu', 'normal', des(10, 4))).toMatchObject({ stress: 20, stressEnTrop: 2 });
    expect(tirerBlessure(fiche({ stress: 2 }), T, 'feu', 'normal', des(1))).toMatchObject({ stressMin: 3, stress: 3 });
    expect(tirerBlessure(fiche(), T, 'feu', 'normal', des(5, 6, 7)).sauvegardes!.corps).toBe(32);
    expect(tirerBlessure(fiche(), T, 'carnage', 'normal', des(4, 8)).stats!.force).toBe(32);
  });
  it('létale : rounds avant le jet de mort ; mort sans jet', () => {
    expect(tirerBlessure(fiche(), T, 'balle', 'normal', des(8, 6)).jets[0].blessure).toMatchObject({ ligne: 8, rounds: 6 });
    expect(tirerBlessure(fiche(), T, 'carnage', 'normal', des(9)).jets[0].blessure!.mortImmediate).toBe(true);
  });
  it('n’efface pas un jet de panique obligatoire', () => {
    const f = fiche({ jets: [{ nom: 'Force', valeur: 40, bonus: 0, cible: 40, mode: 'normal', des: [66], n: 66, ok: false, crit: true, panique: true, heure: 1 }] });
    expect(paniqueAFaire({ ...f, ...tirerBlessure(f, T, 'balle', 'normal', des(1)) })).toBe(true);
  });
});

describe('conséquences', () => {
  it('[–] d’office sur la stat touchée seulement, et plus rien une fois soignée', () => {
    const f = fiche({ conditions: ['contondant 4'] });
    expect(desavantageDe(T, f, 'vitesse')).toBe(true);
    expect(desavantageDe(T, f, 'force')).toBe(false);
    expect(desavantageDe(T, fiche({ conditions: ['contondant 7'] }), 'peur')).toBe(true);
    expect(desavantageDe(T, fiche(), 'vitesse')).toBe(false);
    expect(desavantageDe(null, f, 'vitesse')).toBe(false);
  });
  it('texte anglais retrouvé', () => {
    expect(blessureAffichee(T, 'balle 3', true)).toBe('balle 3 en');
    expect(blessureAffichee(T, 'Cauchemars', true)).toBe('Cauchemars');
  });
  it('les saignements s’additionnent et retirent des PV malgré l’armure', () => {
    const r = tirerBlessure(fiche({ saignement: 2 }), T, 'hemorragie', 'normal', des(5));
    expect(r.saignement).toBe(5);
    expect(saigner(fiche({ pv: 10, saignement: 2, armures: [armure(10)] }))).toMatchObject({ pv: 8 });
  });
  it('soins plafonnés, blessure guérie', () => {
    expect(soigner(fiche({ pv: 15 }), 5)).toEqual({ pv: 18 });
    expect(guerirBlessure(fiche({ pv: 0, blessures: 3, aTirer: 0 }))).toMatchObject({ blessures: 2, pv: 1 });
  });
});

describe('jet de mort', () => {
  it('les dés du texte sont lancés une fois et relus à l’identique, en français et en anglais', () => {
    const j = lancerMort(T, des(2, 4), 1);
    expect(j).toEqual({ n: 2, des: [4], heure: 1 });
    expect(texteMort(T, j, false)).toBe('Mourant : 4 rounds.');
    expect(texteMort(T, j, true)).toBe('Dying: 4 rounds.');
    expect(texteMort(T, lancerMort(T, des(9)), true)).toBe('Mort.');
  });
});

describe('ancienne fiche', () => {
  it('reçoit des valeurs par défaut', () => { expect(normaliserFiche({ nom: 'A', visage: 'v' })).toMatchObject({ saignement: 0, aTirer: 0, recu: [] }); });
});
