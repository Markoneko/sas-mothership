// Tests des règles de jet : un test par scénario de la spec « jets ».
import { describe, expect, it } from 'vitest';
import { normaliserFiche, retirerStressEnTrop, type Fiche } from '../src/core/fiche';
import { applyStress, evalRoll, isPanic, lancerJet, modeDuJet, modifierStress, pick } from '../src/core/rules';

const fiche = (modif: Partial<Fiche> = {}): Fiche => ({
  ...normaliserFiche({ nom: 'Test', visage: 'sc-f-01' }),
  stats: { force: 40, vitesse: 30, intellect: 30, combat: 30 },
  sauvegardes: { mental: 25, peur: 34, corps: 29 },
  ...modif,
});
/** Tirage truqué : renvoie les dés donnés dans l'ordre. */
const des = (...n: number[]) => () => n.shift()!;

describe('réussite et échec', () => {
  it('réussit si le dé est strictement sous la cible', () => {
    expect(evalRoll(39, 40).ok).toBe(true);
    expect(evalRoll(40, 40).ok).toBe(false);
  });
  it('90-99 est toujours un échec', () => {
    expect(evalRoll(92, 105).ok).toBe(false);
    expect(evalRoll(89, 105).ok).toBe(true);
  });
});

describe('stress changé à la main', () => {
  it('monte et baisse, sans passer sous le minimum', () => {
    expect(modifierStress(fiche({ stress: 7, stressMin: 3 }), 2)).toEqual({ stress: 9, stressEnTrop: 0 });
    expect(modifierStress(fiche({ stress: 7, stressMin: 3 }), -10)).toEqual({ stress: 3, stressEnTrop: 0 });
  });
  it('au-delà de 20, le surplus reste à retirer à une stat ou sauvegarde', () => {
    expect(modifierStress(fiche({ stress: 19 }), 5)).toEqual({ stress: 20, stressEnTrop: 4 });
    expect(modifierStress(fiche({ stress: 20, stressEnTrop: 4 }), 1)).toEqual({ stress: 20, stressEnTrop: 5 });
  });
  it('baisser reprend d\'abord le surplus : +5 puis −5 ne change rien', () => {
    expect(modifierStress(fiche({ stress: 20, stressEnTrop: 4 }), -5)).toEqual({ stress: 19, stressEnTrop: 0 });
  });
});

describe('critiques', () => {
  it('un double est critique', () => {
    expect(evalRoll(22, 40)).toMatchObject({ ok: true, crit: true, rank: 3 });
    expect(evalRoll(23, 40).crit).toBe(false);
  });
  it('00 est toujours une réussite critique, même contre 0', () => {
    expect(evalRoll(0, 0)).toMatchObject({ ok: true, crit: true });
  });
  it('99 est toujours un échec critique', () => {
    expect(evalRoll(99, 120)).toMatchObject({ ok: false, crit: true });
  });
  it('un échec critique demande un jet de panique', () => {
    const r = lancerJet(fiche(), 'force', { mode: 'normal', bonus: 0 }, des(66));
    expect(r.jets[0]).toMatchObject({ n: 66, ok: false, crit: true, panique: true });
  });
});

describe('avantage et désavantage', () => {
  it("l'avantage garde le meilleur, le désavantage le pire", () => {
    const ok = evalRoll(10, 40), ko = evalRoll(60, 40);
    expect(pick(ko, ok, 'avantage')).toBe(ok);
    expect(pick(ok, ko, 'desavantage')).toBe(ko);
  });
  it('avantage : 70 et 25 contre 40 garde 25 et réussit', () => {
    const r = lancerJet(fiche(), 'force', { mode: 'avantage', bonus: 0 }, des(70, 25));
    expect(r.jets[0]).toMatchObject({ des: [70, 25], n: 25, ok: true });
  });
  it("cochés ensemble, ils s'annulent et un seul dé est tiré", () => {
    expect(modeDuJet(true, true)).toBe('normal');
    expect(modeDuJet(true, false)).toBe('avantage');
    expect(lancerJet(fiche(), 'force', { mode: modeDuJet(true, true), bonus: 0 }, des(12)).jets[0].des).toEqual([12]);
  });
});

describe('nom du jet et bonus', () => {
  it('le résultat rappelle le nom, le dé et la cible', () => {
    const r = lancerJet(fiche(), 'peur', { mode: 'normal', bonus: 0 }, des(51));
    expect(r.jets[0]).toMatchObject({ nom: 'Peur', n: 51, cible: 34, ok: false });
  });
  it('le bonus de compétence s\'ajoute à la cible', () => {
    expect(lancerJet(fiche(), 'force', { mode: 'normal', bonus: 15 }, des(50)).jets[0]).toMatchObject({ cible: 55, ok: true });
  });
});

describe('stress', () => {
  it('une sauvegarde ratée ajoute 1 stress', () => {
    expect(lancerJet(fiche({ stress: 5 }), 'peur', { mode: 'normal', bonus: 0 }, des(80)).stress).toBe(6);
  });
  it('une stat ratée ajoute aussi 1 stress', () => {
    expect(lancerJet(fiche({ stress: 5 }), 'force', { mode: 'normal', bonus: 0 }, des(80)).stress).toBe(6);
  });
  it('une réussite ne change pas le stress', () => {
    expect(lancerJet(fiche({ stress: 5 }), 'force', { mode: 'normal', bonus: 0 }, des(10)).stress).toBe(5);
  });
  it('à 20 de stress, Peur ratée : le stress reste à 20 et 1 point est à retirer, Peur proposée', () => {
    const r = lancerJet(fiche({ stress: 20 }), 'peur', { mode: 'normal', bonus: 0 }, des(80));
    expect(r).toMatchObject({ stress: 20, stressEnTrop: 1, stressEnTropSur: 'peur' });
    const f = fiche(r);
    expect(retirerStressEnTrop(f, 'peur')).toMatchObject({ stressEnTrop: 0, sauvegardes: { peur: 33, mental: 25 } });
  });
  it('le joueur peut choisir Santé mentale à la place', () => {
    const f = fiche({ stress: 20, stressEnTrop: 1 });
    expect(retirerStressEnTrop(f, 'mental').sauvegardes).toMatchObject({ mental: 24, peur: 34 });
  });
  it('applyStress borne et signale le dépassement', () => {
    expect(applyStress(19, 3)).toEqual({ stress: 20, overflow: 2 });
    expect(applyStress(3, -5)).toEqual({ stress: 2, overflow: 0 });
  });
  it('panique si d20 ≤ stress', () => {
    expect(isPanic(5, 5)).toBe(true);
    expect(isPanic(6, 5)).toBe(false);
  });
});

describe('historique', () => {
  it('le nouveau jet est en tête, avec son heure', () => {
    const r = lancerJet(fiche(), 'force', { mode: 'normal', bonus: 0 }, des(10), 1234);
    expect(r.jets[0].heure).toBe(1234);
  });
  it('au onzième jet, le plus ancien disparaît', () => {
    let f = fiche();
    for (let i = 0; i < 11; i++) f = { ...f, ...lancerJet(f, 'force', { mode: 'normal', bonus: 0 }, des(10), i) };
    expect(f.jets).toHaveLength(10);
    expect(f.jets[0].heure).toBe(10);
    expect(f.jets[9].heure).toBe(1);
  });
});
