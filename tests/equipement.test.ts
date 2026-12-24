import { describe, expect, it } from 'vitest';
import {
  armeDuCatalogue, armureDuCatalogue, chercher, equiperDuLot, jetDegats, lancerDegats, modifierCredits, objetDuCatalogue, payer,
  validerCatalogue, type Catalogue,
} from '../src/core/equipement';
import { normaliserFiche } from '../src/core/fiche';
import { chargeurVide, lancerJetPrepare, paniqueAFaire, preparerJet } from '../src/core/rules';

const t2 = (fr: string, en = fr) => ({ fr, en });
// Catalogue d'essai inventé (le vrai reste hors du dépôt).
const CAT: Catalogue = {
  armes: [
    { id: 'revolver', nom: t2('Revolver'), cout: 750, portee: 'proche', degats: '1d10+1', coups: 6, blessure: t2('Balle', 'Gunshot'), special: t2(''), competence: 'armes-a-feu', aa: false },
    { id: 'scalpel', nom: t2('Scalpel'), cout: 50, portee: 'adjacent', degats: '1d5', coups: 0, blessure: t2('Hémorragie [+]', 'Bleeding [+]'), special: t2(''), competence: 'corps-a-corps', aa: false },
    { id: 'fusil-test', nom: t2('Fusil à rayons', 'Ray gun'), cout: 5000, portee: 'extreme', degats: '4d10', coups: 3, blessure: t2('Balle'), special: t2(''), competence: 'armes-a-feu', aa: true },
  ],
  armures: [{ id: 'combi', nom: t2('Combinaison spatiale', 'Vaccsuit'), cout: 10000, pa: 3, rd: 0, lourde: true, o2: t2('12 h', '12 hrs'), special: t2('Radio') }],
  objets: [
    { id: 'lampe', nom: t2('Lampe torche', 'Flashlight'), cout: 30, description: t2('Éclaire à 10 m.', 'Lights 10 m.') },
    { id: 'automed', nom: t2('Automed (x5)'), cout: 1500, description: t2('Avantage aux soins.', 'Advantage on healing.') },
  ],
};
const fiche = (extra = {}) => normaliserFiche({ nom: 'Ripley', visage: 'x', stats: { force: 34, vitesse: 30, intellect: 30, combat: 40 }, competences: ['armes-a-feu'], ...extra });

describe('catalogue', () => {
  it('valide un catalogue correct et refuse une ligne fautive en disant où', () => {
    expect(validerCatalogue(CAT)).toEqual(CAT);
    const faux = { ...CAT, armes: [{ ...CAT.armes[0], portee: 'loin' }] };
    expect(validerCatalogue(faux)).toBe('armes[0] : « portee » invalide.');
    expect(validerCatalogue({ ...CAT, objets: [CAT.objets[0], CAT.objets[0]] })).toMatch(/en double/);
  });
  it('cherche en français et en anglais, sans accents', () => {
    expect(chercher(CAT.armes, 'RAYON').map((x) => x.id)).toEqual(['fusil-test']);
    expect(chercher(CAT.armes, 'ray gun').map((x) => x.id)).toEqual(['fusil-test']);
    expect(chercher(CAT.objets, 'flash').map((x) => x.id)).toEqual(['lampe']);
  });
  it('pré-remplit une arme, une armure et un objet dans la langue choisie', () => {
    expect(armeDuCatalogue(CAT.armes[0], 'en')).toMatchObject({ nom: 'Revolver', degats: '1d10+1', munitions: 6, max: 6, portee: 'proche', blessure: 'Gunshot', ref: 'revolver' });
    expect(armureDuCatalogue(CAT.armures[0], 'en')).toMatchObject({ nom: 'Vaccsuit', pa: 3, lourde: true, porte: false, detruite: false });
    expect(objetDuCatalogue(CAT.objets[1], 'fr')).toEqual({ nom: 'Automed', detail: 'x5', ref: 'automed' });
  });
  it('modifierCredits ajoute ou retire, sans passer sous 0', () => {
    expect(modifierCredits(420, 1500)).toBe(1920);
    expect(modifierCredits(420, -100)).toBe(320);
    expect(modifierCredits(420, -1000)).toBe(0);
  });
  it('payer retire le coût, ou refuse sans assez de crédits', () => {
    expect(payer(1000, 750)).toBe(250);
    expect(payer(500, 750)).toBeNull();
  });
});

describe('lots de départ reliés au catalogue', () => {
  it('armure portée, arme complète, munitions et objets', () => {
    const r = equiperDuLot('Combinaison spatiale (PA 3); Revolver (12 balles); Cutter (comme scalpel); Lampe torche; Chat', CAT);
    expect(r.armures).toMatchObject([{ nom: 'Combinaison spatiale', pa: 3, porte: true, lourde: true, ref: 'combi' }]);
    expect(r.armes.map((a) => [a.nom, a.munitions, a.max, a.degats])).toEqual([['Revolver', 6, 6, '1d10+1'], ['Cutter', 0, 0, '1d5']]);
    expect(r.materiel).toEqual([
      { nom: 'Munitions Revolver', detail: '6 balles' }, { nom: 'Lampe torche', detail: '', ref: 'lampe' }, { nom: 'Chat', detail: '' },
    ]);
  });
  it('« (1 balle) » charge une seule balle ; « (3 chargeurs) » part en réserve', () => {
    expect(equiperDuLot('Revolver (1 balle)', CAT).armes[0].munitions).toBe(1);
    expect(equiperDuLot('Fusil à rayons (3 chargeurs)', CAT).materiel).toEqual([{ nom: 'Munitions Fusil à rayons', detail: '3 chargeurs' }]);
  });
  it('sans catalogue, seules les armures sont reconnues', () => {
    const r = equiperDuLot('Treillis (PA 2); Revolver (6 balles)', null);
    expect(r.armures).toMatchObject([{ nom: 'Treillis', pa: 2, porte: true }]);
    expect(r.armes).toEqual([]);
    expect(r.materiel).toEqual([{ nom: 'Revolver', detail: '6 balles' }]);
  });
});

describe('dégâts', () => {
  const des = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
  it('lit les formules du livre', () => {
    expect(lancerDegats('3d10', 30, des(4, 10, 1))).toEqual({ des: [4, 10, 1], total: 15 });
    expect(lancerDegats('1d10+1', 30, des(7))?.total).toBe(8);
    expect(lancerDegats('2d10x5', 30, des(3, 4))).toEqual({ des: [3, 4], total: 35 });
    expect(lancerDegats('1', 30)?.total).toBe(1);
    expect(lancerDegats('For/10', 34)?.total).toBe(3);
    expect(lancerDegats('beaucoup', 30)).toBeNull();
  });
  it("s'enregistre dans les derniers jets sans cacher un jet de panique à faire", () => {
    const f = fiche({ armes: [armeDuCatalogue(CAT.armes[0], 'fr')], jets: [{ type: 'carac', nom: 'Combat', valeur: 40, bonus: 0, cible: 40, mode: 'normal', des: [99], n: 99, ok: false, crit: true, panique: true, heure: 1 }] });
    const r = jetDegats(f, 0, des(5), 2)!;
    expect(r.jets[0]).toMatchObject({ type: 'degats', arme: 'Revolver', valeur: 6, formule: '1d10+1' });
    expect(paniqueAFaire({ ...f, ...r })).toBe(true);
  });
});

describe('munitions', () => {
  it('un tir retire un coup ; chargeur vide = pas de tir', () => {
    const f = fiche({ armes: [{ ...armeDuCatalogue(CAT.armes[0], 'fr'), munitions: 1 }] });
    const p = preparerJet(f, { type: 'arme', index: 0 })!;
    const r = lancerJetPrepare(f, p, 'normal', () => 10);
    expect(r.armes?.[0].munitions).toBe(0);
    expect(chargeurVide({ ...f, armes: r.armes! }, 0)).toBe(true);
  });
  it("une arme sans munitions ne change pas", () => {
    const f = fiche({ armes: [armeDuCatalogue(CAT.armes[1], 'fr')] });
    const r = lancerJetPrepare(f, preparerJet(f, { type: 'arme', index: 0 })!, 'normal', () => 10);
    expect('armes' in r).toBe(false);
    expect(chargeurVide(f, 0)).toBe(false);
  });
});

describe('traduction des noms du catalogue', () => {
  it('un nom commun du catalogue suit la langue, un nom donné par le joueur reste', async () => {
    const { armeAffichee, objetAffiche } = await import('../src/core/equipement');
    const fusil = armeDuCatalogue(CAT.armes[2], 'fr');
    expect(armeAffichee(CAT, fusil, 'en').nom).toBe('Ray gun');
    expect(armeAffichee(CAT, { ...fusil, nom: 'Vera' }, 'en').nom).toBe('Vera');
    expect(objetAffiche(CAT, objetDuCatalogue(CAT.objets[0], 'en'), 'fr').nom).toBe('Lampe torche');
  });
  it('une arme peut se tirer avec une autre stat que Combat', () => {
    const f = fiche({ armes: [armeDuCatalogue(CAT.armes[1], 'fr')] });
    expect(preparerJet(f, { type: 'arme', index: 0 })).toMatchObject({ cle: 'combat', valeur: 40 });
    expect(preparerJet(f, { type: 'arme', index: 0, cle: 'force' })).toMatchObject({ cle: 'force', valeur: 34, nom: 'Scalpel (Force)' });
  });
});

describe('lots et tables dans les deux langues', () => {
  it("chaque élément du lot garde l'autre langue et suit le bouton FR / EN", async () => {
    const { equiperDuLotBilingue, objetAffiche, armeAffichee } = await import('../src/core/equipement');
    const r = equiperDuLotBilingue('Revolver (12 balles); Tournevis (comme scalpel); Chat', 'Revolver (12 rounds); Screwdriver (as Scalpel); Cat', CAT, 'fr');
    expect(r.materiel.map((o) => objetAffiche(CAT, o, 'en'))).toMatchObject([{ nom: 'Ammo Revolver', detail: '6 rounds' }, { nom: 'Cat' }]);
    expect(armeAffichee(CAT, r.armes[1], 'en').nom).toBe('Screwdriver');
    // Un nom changé par le joueur ne se traduit plus.
    expect(objetAffiche(CAT, { ...r.materiel[1], nom: 'Minou' }, 'en').nom).toBe('Minou');
  });
  it("retrouve les traductions d'un ancien PJ grâce aux tables", async () => {
    const { dictionnaire, objetAffiche, trinketAffiche } = await import('../src/core/equipement');
    const lots = (x: string) => ({ marine: Array(10).fill(x), androide: Array(10).fill(x), scientifique: Array(10).fill(x), teamster: Array(10).fill(x) });
    const cent = (p: string) => Array.from({ length: 100 }, (_, i) => `${p} ${i}`);
    const t = { lots: lots('Tournevis'), trinkets: cent('Dé'), patchs: cent('Coeur'), en: { lots: lots('Screwdriver'), trinkets: cent('Die'), patchs: cent('Heart') } };
    const d = dictionnaire(t, CAT);
    expect(objetAffiche(CAT, { nom: 'Tournevis', detail: '' }, 'en', d).nom).toBe('Screwdriver');
    expect(trinketAffiche({ trinket: 'Dé 7', patch: '' }, 'trinket', 'en', d)).toBe('Die 7');
  });
  it('les tables anglaises sont facultatives mais vérifiées', async () => {
    const { validerTablesLivre } = await import('../src/core/creation');
    const lots = { marine: Array(10).fill('x'), androide: Array(10).fill('x'), scientifique: Array(10).fill('x'), teamster: Array(10).fill('x') };
    const cent = Array(100).fill('y');
    expect(validerTablesLivre({ lots, trinkets: cent, patchs: cent, en: { lots, trinkets: cent, patchs: [] } })).toMatch(/^en : /);
    expect(validerTablesLivre({ lots, trinkets: cent, patchs: cent, en: { lots, trinkets: cent, patchs: cent } })).toHaveProperty('en');
  });
});
