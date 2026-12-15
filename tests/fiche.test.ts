import { describe, expect, it } from 'vitest';
import { CLASSES, normaliserFiche, nouvelleFiche, stressBorne } from '../src/core/fiche';
import { lienTelephone } from '../src/core/equipage';

describe('nouveau PJ', () => {
  it('part en état normal avec un stress de 2 et un historique vide', () => {
    const f = nouvelleFiche({ nom: 'Cpl. Davis', initiale: 'M', visage: 'ma-m-01', motSecurite: 'Ypsilon', equipage: 'E1', joueur: 'J1' });
    expect(f).toMatchObject({ nom: 'Cpl. Davis', initiale: 'M', equipage: 'E1', visage: 'ma-m-01', etat: 'normal', stress: 2, jets: [] });
  });
});

describe('ancienne fiche', () => {
  it("s'ouvre avec des valeurs par défaut au lieu d'une erreur", () => {
    const f = normaliserFiche({ nom: 'Ancien', visage: 'sc-f-01', etat: 'action', stress: 7 } as never);
    expect(f).toMatchObject({ etat: 'action', stress: 7, classe: '', highScore: 0, pv: 0, blessuresMax: 2, jets: [] });
    expect(f.stats.force).toBe(0);
  });
});

describe('bornes', () => {
  it('une Force de 120 devient 99', () => {
    expect(normaliserFiche({ nom: 'X', visage: 'v', stats: { force: 120 } } as never).stats.force).toBe(99);
  });
  it('les PV et blessures restent entre 0 et leur max', () => {
    const f = normaliserFiche({ nom: 'X', visage: 'v', pv: 30, pvMax: 12, blessures: 5, blessuresMax: 3 });
    expect([f.pv, f.blessures]).toEqual([12, 3]);
  });
  it('le stress reste entre 2 et 20', () => {
    expect(stressBorne(20, 1)).toBe(20);
    expect(stressBorne(2, -1)).toBe(2);
    expect(normaliserFiche({ nom: 'X', visage: 'v', stress: 40 }).stress).toBe(20);
  });
});

describe('classe', () => {
  it('le Teamster a sa réponse au trauma', () => {
    expect(CLASSES.teamster.trauma).toContain("l'avantage sur un jet de panique");
  });
  it('une classe inconnue est ignorée', () => {
    expect(normaliserFiche({ nom: 'X', visage: 'v', classe: 'pirate' as never }).classe).toBe('');
  });
});

describe('lien téléphone', () => {
  it('pointe vers mobile.html dans le même dossier', () => {
    expect(lienTelephone('J2', 'https://x.github.io/sas/dev/panel.html')).toBe('https://x.github.io/sas/dev/mobile.html?pj=J2');
  });
});

describe('derniers mots', () => {
  it('Anciennes fiches : récit vide ; textes bornés', async () => {
    const { normaliserFiche } = await import('../src/core/fiche');
    const f = normaliserFiche({ nom: 'X', visage: 'v' } as never);
    expect([f.mortDate, f.mortConditions, f.derniersMots]).toEqual(['', '', '']);
    const g = normaliserFiche({ nom: 'X', visage: 'v', mortDate: 'x'.repeat(99), derniersMots: 'y'.repeat(300) } as never);
    expect(g.mortDate).toHaveLength(40);
    expect(g.derniersMots).toHaveLength(120);
  });
});
