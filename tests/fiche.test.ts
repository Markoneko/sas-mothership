import { describe, expect, it } from 'vitest';
import { ficheDeTest, stressBorne } from '../src/core/fiche';
import { lienTelephone } from '../src/data/partie';

describe('fiche de test', () => {
  it('part en état normal avec un stress de 2', () => {
    const v = { id: 'sc-f-01', classe: 'scientifique', genre: 'f' as const, images: { normal: '', action: '', panique: '' } };
    expect(ficheDeTest(v)).toEqual({ nom: 'Scientifique F 01', visage: 'sc-f-01', etat: 'normal', stress: 2 });
  });
});

describe('stress', () => {
  it('reste entre 2 et 20', () => {
    expect(stressBorne(20, 1)).toBe(20);
    expect(stressBorne(2, -1)).toBe(2);
    expect(stressBorne(7, 1)).toBe(8);
  });
});

describe('lien téléphone', () => {
  it('pointe vers mobile.html dans le même dossier', () => {
    expect(lienTelephone('P1', 'J2', 'https://x.github.io/sas/dev/panel.html')).toBe('https://x.github.io/sas/dev/mobile.html?p=P1&pj=J2');
  });
});
