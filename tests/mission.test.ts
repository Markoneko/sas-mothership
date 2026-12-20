import { describe, expect, it } from 'vitest';
import {
  RESERVATION_MS, confirmationFin, idDepuisLien, libelleMembre, lienBadge, manquesCreation, nettoyerNom,
  normaliserInitiale, titreBandeau, visageLibre, visagesLibres, type Reservation,
} from '../src/core/mission';
import * as m from '../src/core/mission';
import type { Visage } from '../src/core/portraits';

const v = (id: string): Visage => ({ id, classe: 'x', genre: 'f', images: { normal: '', action: '', panique: '' } });
const catalogue = ['ma-m-01', 'sc-f-01', 'an-f-01'].map(v);
const T = 1_000_000;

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

describe('bandeau', () => {
  it('Même forme partout : SAS// PJ // Équipage', () => {
    expect(titreBandeau('Strasius', { nom: 'Nostromo', statut: 'actif' })).toBe('SAS// Strasius // Nostromo');
  });
  it('PJ libre, ou équipage disparu : « // libre »', () => {
    expect(titreBandeau('Strasius', null)).toBe('SAS// Strasius // libre');
    expect(titreBandeau('Strasius', { nom: 'Nostromo', statut: 'archive' })).toBe('SAS// Strasius // libre');
  });
  it('membres : nom du PJ et initiales du joueur', () => {
    expect(libelleMembre({ nom: 'Cpl. Davis', initiale: 'M' })).toBe('Cpl. Davis (M.)');
    expect(libelleMembre({ nom: 'Strasius', initiale: 'MP' })).toBe('Strasius (M.P.)');
    expect(libelleMembre({ nom: 'Sans initiale', initiale: '' })).toBe('Sans initiale');
  });
  it('garde 1 à 3 lettres majuscules pour les initiales', () => {
    expect(normaliserInitiale('m.p.')).toBe('MP');
    expect(normaliserInitiale('abcd')).toBe('ABC');
    expect(normaliserInitiale('12')).toBe('');
  });
});

describe('badge et rattachement', () => {
  it('lien du badge à côté de la page', () => {
    expect(lienBadge('J1', 'https://x.github.io/sas/dev/panel.html')).toBe('https://x.github.io/sas/dev/mobile.html?j=J1');
  });
  it('lit le PJ dans un lien collé', () => {
    expect(idDepuisLien(' https://x.github.io/sas/dev/mobile.html?pj=AbC123xyz789 ')).toBe('AbC123xyz789');
    expect(idDepuisLien('AbC123xyz789QWE')).toBe('AbC123xyz789QWE');
  });
  it('refuse ce qui n’est pas un lien de PJ', () => {
    expect(idDepuisLien('https://x.github.io/sas/dev/mobile.html?j=J1')).toBeNull();
    expect(idDepuisLien('bonjour !')).toBeNull();
  });
});

describe('création et disparition', () => {
  it('liste ce qui manque pour créer le PJ', () => {
    expect(manquesCreation({ nom: ' ', initiale: 'M', visage: '', motSecurite: 'x' })).toEqual(['nom du PJ', 'portrait']);
    expect(manquesCreation({ nom: 'Davis', initiale: 'M', visage: 'ma-m-01', motSecurite: 'Ypsilon' })).toEqual([]);
  });
  it('nettoie les noms', () => {
    expect(nettoyerNom('  Cpl.   Davis ')).toBe('Cpl. Davis');
  });
  it('confirme la disparition seulement avec le nom de l’équipage', () => {
    expect(confirmationFin(' nostromo ', 'Nostromo')).toBe(true);
    expect(confirmationFin('Prométhée', 'Nostromo')).toBe(false);
  });
});

describe('supprimer et mort d\'un PJ', async () => {
  const { nomConfirme, visibles, nomListe } = await import('../src/core/mission');
  const { normaliserFiche } = await import('../src/core/fiche');
  it('Confirmation par le nom : accents et casse ignorés, nom vide refusé', () => {
    expect(nomConfirme('  davis ', 'Davis')).toBe(true);
    expect(nomConfirme('Hélène', 'HELENE')).toBe(true);
    expect(nomConfirme('Davi', 'Davis')).toBe(false);
    expect(nomConfirme('', '')).toBe(false);
  });
  it('PJ supprimé : absent des listes', () => {
    expect(visibles([{ id: 'a', supprime: true }, { id: 'b', supprime: false }, { id: 'c' }]).map((x) => x.id)).toEqual(['b', 'c']);
  });
  it('PJ mort : † devant le nom', () => {
    expect(nomListe({ nom: 'Davis', mort: 123 } as never)).toMatch(/^† /);
    expect(nomListe({ nom: 'Davis', mort: 0 } as never)).not.toMatch(/†/);
  });
  it('Anciennes fiches : ni supprimées ni mortes', () => {
    const f = normaliserFiche({ nom: 'X', visage: 'v' } as never);
    expect(f.supprime).toBe(false);
    expect(f.mort).toBe(0);
  });
});

describe('rôles (mission-et-warden)', () => {
  it('Badge collé : lien complet ou identifiant seul', () => {
    expect(m.idBadgeDepuisLien('https://x.github.io/sas/mobile.html?j=AbCdEfGhIjKl123')).toBe('AbCdEfGhIjKl123');
    expect(m.idBadgeDepuisLien('  AbCdEfGhIjKl123 ')).toBe('AbCdEfGhIjKl123');
    expect(m.idBadgeDepuisLien('bonjour')).toBeNull();
  });
  it('Mot de passe Warden : même mot, même empreinte ; autre mot ou autre sel, autre empreinte', async () => {
    const a = await m.empreinte('Ypsilon14', 'sel1');
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await m.empreinte(' Ypsilon14 ', 'sel1')).toBe(a);
    expect(await m.empreinte('ypsilon14', 'sel1')).not.toBe(a);
    expect(await m.empreinte('Ypsilon14', 'sel2')).not.toBe(a);
  });
  const pjs = [
    { id: 'a', joueur: 'A' }, { id: 'b', joueur: 'B' }, { id: 'pre', joueur: '' }, { id: 'sup', joueur: 'A', supprime: true },
  ];
  it('Comlink joueur : ses PJ seulement ; Warden : tous ; sans badge : rien', () => {
    expect(m.pjsDuComlink(pjs, 'A', false).map((p) => p.id)).toEqual(['a']);
    expect(m.pjsDuComlink(pjs, '', true).map((p) => p.id)).toEqual(['a', 'b', 'pre']);
    expect(m.pjsDuComlink(pjs, '', false)).toEqual([]);
  });
  it('Nom de joueur : même clé malgré majuscules, accents et espaces', () => {
    expect(m.cleNomJoueur('  Marko  P. ')).toBe('marko-p');
    expect(m.cleNomJoueur('Éloïse')).toBe(m.cleNomJoueur('eloise'));
    expect(m.cleNomJoueur('!!')).toBe('');
  });
  it('PJ prétiré : récupérable par un badge, une seule fois', () => {
    expect(m.recuperable({ joueur: '' }, 'A')).toBe(true);
    expect(m.recuperable({ joueur: 'B' }, 'A')).toBe(false);
    expect(m.recuperable({ joueur: '' }, '')).toBe(false);
  });
  it('Mission introuvable : le tableau redevient « sans mission »', () => {
    expect(m.etatMissionTableau(undefined, undefined)).toBe('chargement');
    expect(m.etatMissionTableau(null, undefined)).toBe('aucune');
    expect(m.etatMissionTableau('x', null)).toBe('aucune');
    expect(m.etatMissionTableau('x', undefined)).toBe('chargement');
    expect(m.etatMissionTableau('x', { statut: 'archive' })).toBe('terminee');
    expect(m.etatMissionTableau('x', { statut: 'actif' })).toBe('en-cours');
  });
});
