// Tests de la capacité « panique » : un test par scénario de la spec.
import { describe, expect, it } from 'vitest';
import { motSecuriteOk, normaliserFiche, type Fiche } from '../src/core/fiche';
import { TABLE_VIDE, lancerPanique, lancerRepos, pireSauvegarde, validerTable, variationStress, type TablePanique } from '../src/core/panique';
import { lancerJet, paniqueAFaire } from '../src/core/rules';

const fiche = (modif: Partial<Fiche> = {}): Fiche => ({
  ...normaliserFiche({ nom: 'Test', visage: 'sc-f-01' }),
  stats: { force: 40, vitesse: 30, intellect: 30, combat: 30 },
  sauvegardes: { mental: 30, peur: 34, corps: 45 },
  ...modif,
});
const des = (...n: number[]) => () => n.shift()!;
/** Table de démonstration neutre (pas le texte du livre). */
const table: TablePanique = Array.from({ length: 20 }, (_, i) => ({ texte: `Effet ${i + 1}` }));
table[1] = { texte: 'Effet 2', stress: 1 };
table[3] = { texte: 'Effet 4', stressMin: 1 };
table[6] = { texte: 'Effet 7', condition: 'Cauchemars' };
table[14] = { texte: 'Effet 15', stress: '-1d10' };
table[17] = { texte: 'Effet 18', relancer: 2, stressMin: 1 };

describe('jet de panique', () => {
  it('réussi si le d20 est strictement au-dessus du stress', () => {
    const r = lancerPanique(fiche({ stress: 8 }), table, 'normal', des(9));
    expect(r.jets[0]).toMatchObject({ type: 'panique', n: 9, ok: true });
    expect(r).toMatchObject({ stress: 8, etat: 'normal' });
  });
  it('égalité : le PJ panique et le portrait passe en panique', () => {
    const r = lancerPanique(fiche({ stress: 8 }), table, 'normal', des(8));
    expect(r.jets[0].ok).toBe(false);
    expect(r.etat).toBe('panique');
  });
  it("avec avantage, un dé réussi l'emporte", () => {
    expect(lancerPanique(fiche({ stress: 8 }), table, 'avantage', des(3, 15)).jets[0]).toMatchObject({ n: 15, ok: true });
  });
  it('avec avantage, si les deux paniquent, on garde le plus petit', () => {
    expect(lancerPanique(fiche({ stress: 8 }), table, 'avantage', des(6, 2)).jets[0].n).toBe(2);
  });
  it('avec désavantage, un dé raté l\'emporte', () => {
    expect(lancerPanique(fiche({ stress: 8 }), table, 'desavantage', des(15, 3)).jets[0]).toMatchObject({ n: 3, ok: false });
  });
});

describe('jet de panique après un échec critique', () => {
  it('est à faire après un échec critique, plus après le jet de panique', () => {
    const f = fiche();
    const apres = { ...f, ...lancerJet(f, 'force', { mode: 'normal', bonus: 0 }, des(66)) };
    expect(paniqueAFaire(apres)).toBe(true);
    expect(paniqueAFaire({ ...apres, ...lancerPanique(apres, table, 'normal', des(20)) })).toBe(false);
  });
});

describe('effet de panique', () => {
  it('effet avec stress : +1', () => {
    const r = lancerPanique(fiche({ stress: 5 }), table, 'normal', des(2));
    expect(r.jets[0].effets).toEqual(['2. Effet 2']);
    expect(r.stress).toBe(6);
  });
  it('hausse du stress minimum : 2 → 3, et le stress suit', () => {
    const r = lancerPanique(fiche({ stress: 5 }), table, 'normal', des(4));
    expect(r.stressMin).toBe(3);
    expect(normaliserFiche({ ...fiche(), ...r, stress: 2 }).stress).toBe(3);
  });
  it('condition ajoutée à la fiche', () => {
    expect(lancerPanique(fiche({ stress: 9 }), table, 'normal', des(7)).conditions).toEqual(['Cauchemars']);
  });
  it('stress en dés : -1d10', () => {
    expect(lancerPanique(fiche({ stress: 18 }), table, 'normal', des(15), () => 6).stress).toBe(12);
  });
  it('tirer deux fois : deux effets en plus', () => {
    const r = lancerPanique(fiche({ stress: 19 }), table, 'normal', des(18, 2, 7));
    expect(r.jets[0].effets).toEqual(['18. Effet 18', '2. Effet 2', '7. Effet 7']);
    expect(r).toMatchObject({ stressMin: 3, stress: 20, conditions: ['Cauchemars'] });
  });
  it('table absente : message pour le Warden', () => {
    const r = lancerPanique(fiche({ stress: 9 }), null, 'normal', des(3));
    expect(r.jets[0].effets).toEqual([TABLE_VIDE]);
    expect(r.etat).toBe('panique');
  });
});

describe('table de panique', () => {
  it('accepte 20 entrées valides', () => {
    expect(validerTable(table)).toBe(table);
  });
  it('refuse un fichier de 19 entrées', () => {
    expect(validerTable(table.slice(1))).toMatch(/20 entrées/);
  });
  it('refuse un stress mal écrit', () => {
    const t = [...table]; t[0] = { texte: 'x', stress: 'beaucoup' };
    expect(validerTable(t)).toMatch(/Entrée 1/);
  });
  it('lance les dés de stress', () => {
    expect(variationStress('-1d5', () => 4)).toBe(-4);
    expect(variationStress('+2d10', () => 3)).toBe(6);
    expect(variationStress(2)).toBe(2);
  });
});

describe('sauvegarde de repos', () => {
  it('se fait sur la pire sauvegarde', () => {
    expect(pireSauvegarde(fiche())).toBe('mental');
  });
  it('réussie : 24 sous 30, stress 12 → 8', () => {
    const r = lancerRepos(fiche({ stress: 12 }), 'normal', des(24));
    expect(r.stress).toBe(8);
    expect(r.jets[0]).toMatchObject({ type: 'repos', nom: 'Repos (Santé mentale)', ok: true });
  });
  it('ratée : 56 contre 30, stress 12 → 13', () => {
    expect(lancerRepos(fiche({ stress: 12 }), 'normal', des(56)).stress).toBe(13);
  });
  it('ne descend pas sous le stress minimum', () => {
    expect(lancerRepos(fiche({ stress: 4, stressMin: 3 }), 'normal', des(29)).stress).toBe(3);
  });
});

describe('mot de sécurité', () => {
  it('bon mot, sans majuscules ni accents', () => {
    expect(motSecuriteOk(' ypsilon ', 'Ypsilon')).toBe(true);
    expect(motSecuriteOk('Elodie', 'Élodie')).toBe(true);
  });
  it('mauvais mot', () => {
    expect(motSecuriteOk('Nostromo', 'Ypsilon')).toBe(false);
  });
});

describe('stress minimum', () => {
  it('stress sous le minimum : saisi 2 avec un minimum de 3 → 3', () => {
    expect(normaliserFiche({ nom: 'X', visage: 'v', stressMin: 3, stress: 2 }).stress).toBe(3);
  });
  it('un jet raté respecte le minimum', () => {
    expect(lancerJet(fiche({ stress: 5, stressMin: 3 }), 'force', { mode: 'normal', bonus: 0 }, des(80)).stress).toBe(6);
  });
});
