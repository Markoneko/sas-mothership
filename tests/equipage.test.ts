import { describe, expect, it } from 'vitest';
import {
  LETTRES_CODE, RESERVATION_MS, confirmationMort, genererCode, libelleMembre, manquesCreation, nettoyerNom,
  normaliserCode, normaliserInitiale, titreBarre, visageLibre, visagesLibres, type Reservation,
} from '../src/core/equipage';
import type { Visage } from '../src/core/portraits';

const v = (id: string): Visage => ({ id, classe: 'x', genre: 'f', images: { normal: '', action: '', panique: '' } });
const catalogue = ['ma-m-01', 'sc-f-01', 'an-f-01'].map(v);
const T = 1_000_000;

describe("code d'équipage", () => {
  it('fait 6 lettres, sans I ni O', () => {
    const c = genererCode();
    expect(c).toMatch(/^[A-Z]{6}$/);
    expect(c).not.toMatch(/[IO]/);
    expect(genererCode(() => 0)).toBe('AAAAAA');
    expect(genererCode(() => 0.9999)).toBe(LETTRES_CODE.at(-1)!.repeat(6));
  });
  it('se tape sans tenir compte des majuscules ni des espaces', () => {
    expect(normaliserCode(' kxv tqa ')).toBe('KXVTQA');
  });
  it('refuse une saisie qui ne peut pas être un code', () => {
    expect(normaliserCode('ABC')).toBeNull();
    expect(normaliserCode('ABCDE1')).toBeNull();
    expect(normaliserCode('ABCDEO')).toBeNull();
  });
});

describe('portrait réservé', () => {
  const pris: Reservation = { personnage: 'davis', reserve: T, pris: true };
  it('Visage pris : plus proposé à personne', () => {
    expect(visageLibre(pris, T + 10 * RESERVATION_MS, 'autre')).toBe(false);
    expect(visagesLibres(catalogue, new Map([['ma-m-01', pris]]), T, 'autre').map((x) => x.id)).toEqual(['sc-f-01', 'an-f-01']);
  });
  it('Pendant la création : réservé pour les autres, toujours proposé à celui qui le choisit', () => {
    const r: Reservation = { personnage: 'lane', reserve: T, pris: false };
    expect(visageLibre(r, T + 5_000, 'autre')).toBe(false);
    expect(visageLibre(r, T + 5_000, 'lane')).toBe(true);
  });
  it('Page fermée : la réservation non renouvelée est ignorée après 1 minute', () => {
    const r: Reservation = { personnage: 'lane', reserve: T, pris: false };
    expect(visageLibre(r, T + RESERVATION_MS - 1, 'autre')).toBe(false);
    expect(visageLibre(r, T + RESERVATION_MS, 'autre')).toBe(true);
  });
  it('Création annulée : sans réservation, le visage est libre', () => {
    expect(visageLibre(undefined, T, 'autre')).toBe(true);
  });
  it('Nouveau visage : tout visage du catalogue à jour est proposé', () => {
    expect(visagesLibres([...catalogue, v('ro-m-01')], new Map(), T, 'moi').map((x) => x.id)).toContain('ro-m-01');
  });
});

describe('membres et barre', () => {
  it('affiche le nom du PJ et l’initiale du joueur', () => {
    expect(libelleMembre({ nom: 'Cpl. Davis', initiale: 'M' })).toBe('Cpl. Davis (M.)');
    expect(libelleMembre({ nom: 'Dr Lane', initiale: 'MP' })).toBe('Dr Lane (M.P.)');
    expect(libelleMembre({ nom: 'Sans initiale', initiale: '' })).toBe('Sans initiale');
  });
  it('affiche le nom de l’équipage, ou « sans équipage »', () => {
    expect(titreBarre({ nom: 'Nostromo' })).toBe('SAS// Nostromo');
    expect(titreBarre(null)).toBe('SAS// — sans équipage');
  });
  it('garde 1 à 3 lettres majuscules pour les initiales', () => {
    expect(normaliserInitiale(' m')).toBe('M');
    expect(normaliserInitiale('m.p.')).toBe('MP');
    expect(normaliserInitiale('abcd')).toBe('ABC');
    expect(normaliserInitiale('é')).toBe('É');
    expect(normaliserInitiale('12')).toBe('');
  });
});

describe('création et fin', () => {
  it('liste ce qui manque pour créer le PJ', () => {
    expect(manquesCreation({ nom: ' ', initiale: 'M', visage: '', motSecurite: 'x' })).toEqual(['nom du PJ', 'portrait']);
    expect(manquesCreation({ nom: 'Davis', initiale: 'M', visage: 'ma-m-01', motSecurite: 'Ypsilon' })).toEqual([]);
    // Créer un équipage sans lui donner de nom n'est plus possible (recette R2).
    expect(manquesCreation({ nom: 'Davis', initiale: 'M', visage: 'ma-m-01', motSecurite: 'Y', nomEquipage: ' ' })).toEqual(['nom de l’équipage']);
  });
  it('nettoie les noms', () => {
    expect(nettoyerNom('  Cpl.   Davis ')).toBe('Cpl. Davis');
    expect(nettoyerNom('x'.repeat(60))).toHaveLength(40);
  });
  it('confirme la mort seulement avec le nom de l’équipage', () => {
    expect(confirmationMort(' nostromo ', 'Nostromo')).toBe(true);
    expect(confirmationMort('Prométhée', 'Nostromo')).toBe(false);
    expect(confirmationMort('', '')).toBe(false);
  });
});
