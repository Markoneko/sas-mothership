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

describe('interface en anglais', () => {
  it('Chaque texte du dictionnaire a sa version FR et EN', async () => {
    const { t } = await import('../src/ui/langue');
    const src = (await import('node:fs')).readFileSync('src/ui/langue.ts', 'utf8');
    const cles = [...src.matchAll(/^ {2}(\w+): \[/gm)].map((m) => m[1]);
    expect(cles.length).toBeGreaterThan(150);
    for (const c of cles.filter((x) => !['force', 'vitesse', 'intellect', 'combat', 'mental', 'peur', 'corps', 'marine', 'androide', 'scientifique', 'teamster', 'adjacent', 'proche', 'longue', 'extreme'].includes(x))) {
      expect(t('fr', c as never).trim(), c).not.toBe('');
      expect(t('en', c as never).trim(), c).not.toBe('');
    }
  });
  it('Langue de l\'appareil au premier lancement', async () => {
    const { langueAppareil } = await import('../src/ui/langue');
    expect(langueAppareil(['fr-FR', 'en'])).toBe('fr');
    expect(langueAppareil(['en-GB'])).toBe('en');
    expect(langueAppareil(['de-DE'])).toBe('en');
    expect(langueAppareil([])).toBe('fr');
  });
  it('Table de panique : effet et condition affichés en anglais', async () => {
    const { conditionAffichee, effetAffiche, validerTable } = await import('../src/core/panique');
    const table = Array.from({ length: 20 }, (_, i) => ({ texte: `FR ${i + 1}`, en: { texte: `EN ${i + 1}` } })) as never[];
    (table as { condition?: string; en: { condition?: string } }[])[6] = { texte: 'FR 7', condition: 'Cauchemars', en: { texte: 'EN 7', condition: 'Nightmares' } } as never;
    expect(typeof validerTable(table)).not.toBe('string');
    expect(effetAffiche(table, '7. FR 7', true)).toBe('7. EN 7');
    expect(effetAffiche(table, '7. FR 7', false)).toBe('7. FR 7');
    expect(effetAffiche(table, '7. autre texte', true)).toBe('7. autre texte');
    expect(conditionAffichee(table, 'Cauchemars', true)).toBe('Nightmares');
    expect(conditionAffichee(table, 'Saisie libre', true)).toBe('Saisie libre');
    expect(validerTable([{ texte: 'x', condition: 'c', en: { texte: 'y' } }, ...table.slice(1)])).toMatch(/en.condition/);
  });
});

describe('jet libre', () => {
  it('Main de dés : formule, limite, tirage, ni stress ni panique', async () => {
    const { ajouterDe, formulePoignee, lancerPoignee, nombreDes, paniqueAFaire } = await import('../src/core/rules');
    const { normaliserFiche } = await import('../src/core/fiche');
    let p = ajouterDe(ajouterDe(ajouterDe({}, 10), 5), 10);
    expect(formulePoignee(p)).toBe('1d5 + 2d10');
    for (let i = 0; i < 20; i++) p = ajouterDe(p, 100);
    expect(nombreDes(p)).toBe(10);
    const f = normaliserFiche({ nom: 'X', visage: 'v', stress: 5 } as never);
    const faces: number[] = [];
    const m = lancerPoignee(f, { 10: 2, 5: 1 }, (n) => { faces.push(n); return n === 5 ? 3 : 4 + faces.length; })!;
    expect(faces).toEqual([5, 10, 10]);
    expect(m.jets[0]).toMatchObject({ type: 'des', formule: '1d5 + 2d10', des: [3, 6, 7], valeur: 16 });
    expect(paniqueAFaire({ ...f, jets: m.jets })).toBe(false);
    expect(lancerPoignee(f, {})).toBeNull();
  });
  it('Bulle sous le pion', async () => {
    const { texteBulle } = await import('../src/miro/annonce');
    expect(texteBulle({ nom: 'Davis' }, { type: 'des', formule: '2d10', nom: '2d10', valeur: 12 } as never, 'fr')).toEqual(['Davis', '2d10', '= 12']);
    expect(texteBulle({ nom: 'Davis' }, { type: 'carac', cle: 'force', nom: 'Force', n: 34, cible: 40, ok: true, crit: false } as never, 'fr'))
      .toEqual(['Davis', 'Force 34 / 40', 'RÉUSSITE']);
  });
});
