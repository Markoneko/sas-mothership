import { describe, expect, it } from 'vitest';
import {
  appliquerClasse, budgetRempli, competencePossible, libelleBudget, objetsDuLot, retirerCompetence,
  tirerCredits, tirerPV, tirerSauvegarde, tirerStat, validerTablesLivre,
} from '../src/core/creation';

const des = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
const base = {
  stats: { force: 35, vitesse: 41, intellect: 32, combat: 36 },
  sauvegardes: { mental: 25, peur: 29, corps: 34 },
};

describe('tirages de création', () => {
  it('stat 2d10+25, sauvegarde 2d10+10, PV 1d10+10, crédits 2d10×10', () => {
    expect(tirerStat(des(3, 7)).valeur).toBe(35);
    expect(tirerSauvegarde(des(10, 10)).valeur).toBe(30);
    expect(tirerPV(des(4)).valeur).toBe(14);
    expect(tirerCredits(des(6, 8))).toEqual({ des: [6, 8], valeur: 140 });
  });
});

describe('classe', () => {
  it('Marine : Combat 46, Corps 44, Peur 49, 3 blessures max', () => {
    const r = appliquerClasse(base, 'marine');
    expect([r.stats.combat, r.sauvegardes.corps, r.sauvegardes.peur, r.blessuresMax]).toEqual([46, 44, 49, 3]);
  });
  it('Androïde : +20 Intellect, –10 à la stat choisie, +60 Peur', () => {
    const r = appliquerClasse(base, 'androide', 'vitesse');
    expect([r.stats.intellect, r.stats.vitesse, r.sauvegardes.peur, r.blessuresMax]).toEqual([52, 31, 89, 3]);
  });
  it('Scientifique : +10 Intellect, +5 à la stat choisie, +30 Santé mentale', () => {
    const r = appliquerClasse(base, 'scientifique', 'intellect');
    expect([r.stats.intellect, r.sauvegardes.mental, r.blessuresMax]).toEqual([47, 55, 2]);
  });
  it('Teamster : +5 partout, +10 aux sauvegardes', () => {
    const r = appliquerClasse(base, 'teamster');
    expect([r.stats.force, r.stats.combat, r.sauvegardes.mental, r.sauvegardes.corps]).toEqual([40, 41, 35, 44]);
  });
  it('ne dépasse jamais 99', () => {
    expect(appliquerClasse({ ...base, sauvegardes: { ...base.sauvegardes, peur: 50 } }, 'androide').sauvegardes.peur).toBe(99);
  });
});

describe('compétences de départ', () => {
  it('Marine : Armes à feu remplit le budget, plus rien après', () => {
    expect(competencePossible('armes-a-feu', 'marine', [])).toBe(true);
    expect(budgetRempli('marine', ['armes-a-feu'])).toBe(true);
    expect(competencePossible('zoologie', 'marine', ['armes-a-feu'])).toBe(false);
  });
  it('Marine : ou 2 Formées', () => {
    expect(budgetRempli('marine', ['zoologie', 'chimie'])).toBe(true);
    expect(competencePossible('pilotage', 'marine', ['zoologie'])).toBe(false);
  });
  it('un Expert sans prérequis acquis est refusé', () => {
    expect(competencePossible('pilotage', 'marine', [])).toBe(false);
  });
  it('Scientifique : Formée → Expert → Maître + 1 Formée', () => {
    let c: string[] = [];
    for (const id of ['linguistique', 'psychologie', 'sophontologie', 'chimie']) {
      expect(competencePossible(id, 'scientifique', c)).toBe(true);
      c = [...c, id];
    }
    expect(budgetRempli('scientifique', c)).toBe(true);
  });
  it('retirer Psychologie retire Sophontologie (cascade)', () => {
    expect(retirerCompetence('psychologie', 'scientifique', ['linguistique', 'psychologie', 'sophontologie'])).toEqual(['linguistique']);
  });
  it('Teamster : 1 Formée ET 1 Expert', () => {
    expect(budgetRempli('teamster', ['pilotage'])).toBe(false);
    expect(budgetRempli('teamster', ['pilotage', 'art'])).toBe(true);
    expect(libelleBudget('teamster')).toBe('1 Formée ET 1 Expert');
    expect(libelleBudget('marine')).toBe('1 Expert OU 2 Formées');
  });
});

describe('tables du livre', () => {
  const dix = Array.from({ length: 10 }, (_, i) => `lot ${i}`);
  const cent = Array.from({ length: 100 }, (_, i) => `x ${i}`);
  it('accepte un fichier complet', () => {
    expect(typeof validerTablesLivre({ lots: { marine: dix, androide: dix, scientifique: dix, teamster: dix }, trinkets: cent, patchs: cent })).toBe('object');
  });
  it('refuse un lot incomplet', () => {
    expect(validerTablesLivre({ lots: { marine: dix.slice(1) }, trinkets: cent, patchs: cent })).toContain('lots.marine');
  });
  it('découpe un lot en objets', () => {
    expect(objetsDuLot("Armure de combat (PA 3); Fusil d'assaut ;")).toEqual([
      { nom: 'Armure de combat (PA 3)', detail: '' }, { nom: "Fusil d'assaut", detail: '' },
    ]);
  });
});

describe('tables lues comme dans le livre', () => {
  it('lot de 0 à 9, trinket et patch de 00 à 99', async () => {
    const { tirerLot, tirerD100 } = await import('../src/core/creation');
    expect([tirerLot(() => 1).valeur, tirerLot(() => 10).valeur]).toEqual([0, 9]);
    expect([tirerD100(() => 1).valeur, tirerD100(() => 100).valeur]).toEqual([0, 99]);
  });
});

describe("anciennes armures « PA n »", () => {
  it('deviennent des armures portées à la lecture de la fiche', async () => {
    const { normaliserFiche } = await import('../src/core/fiche');
    const f = normaliserFiche({ nom: 'Ripley', visage: 'x', materiel: [
      { nom: 'Armure de combat standard (PA 7)', detail: '' }, { nom: 'Lampe torche', detail: '' }, { nom: 'Treillis', detail: 'PA 2 · kaki' },
    ] });
    expect(f.materiel).toEqual([{ nom: 'Lampe torche', detail: '' }]);
    expect(f.armures.map((a) => [a.nom, a.pa, a.porte, a.special])).toEqual([['Armure de combat standard', 7, true, ''], ['Treillis', 2, true, 'kaki']]);
  });
  it("ne convertit plus rien quand la fiche a déjà une liste d'armures", async () => {
    const { normaliserFiche } = await import('../src/core/fiche');
    const f = normaliserFiche({ nom: 'R', visage: 'x', armures: [], materiel: [{ nom: 'Badge PA 3', detail: '' }] });
    expect(f.armures).toEqual([]);
    expect(f.materiel).toHaveLength(1);
  });
});
