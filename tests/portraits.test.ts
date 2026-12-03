import { describe, expect, it } from 'vitest';
import { visagesManquants, type Visage } from '../src/core/portraits';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
// @ts-expect-error script Node sans types
import { buildCatalogue, imageSize, parseName } from '../tools/portraits/catalogue.mjs';

const ok = { width: 128, height: 197 };
const visage = (id: string) => ['normal', 'action', 'panique'].map((e) => ({ name: `${id}-${e}.jpg`, size: ok }));

describe('parseName', () => {
  it('reconnaît un nom conforme', () => {
    expect(parseName('sc-f-01-panique.jpg')).toMatchObject({ id: 'sc-f-01', classe: 'sc', genre: 'f', etat: 'panique' });
  });
  it('refuse un nom hors convention', () => {
    expect(parseName('F-Sc-01-1.jpg')).toBeNull();
    expect(parseName('sc-f-00-normal.jpg')).toBeNull();
    expect(parseName('xx-f-01-normal.jpg')).toBeNull();
  });
});

describe('buildCatalogue', () => {
  it('regroupe les trois états par visage', () => {
    const c = buildCatalogue([...visage('sc-f-01'), ...visage('an-n-01')]);
    expect(c.visages.map((v: { id: string }) => v.id)).toEqual(['an-n-01', 'sc-f-01']);
    expect(c.visages[1].images.panique).toBe('portraits/sc-f-01-panique.jpg');
  });
  it('signale un nom invalide', () => {
    expect(() => buildCatalogue([{ name: 'F-Sc-01-1.jpg', size: ok }])).toThrow(/F-Sc-01-1\.jpg/);
  });
  it('signale une mauvaise taille', () => {
    expect(() => buildCatalogue([{ name: 'sc-f-01-normal.jpg', size: { width: 88, height: 140 } }])).toThrow(/88×140/);
  });
  it('signale un état manquant', () => {
    expect(() => buildCatalogue(visage('sc-f-01').slice(0, 2))).toThrow(/état panique manquant/);
  });
});

describe('portraits livrés', () => {
  // Chaque nouveau pack ajoute des visages : 3 images par visage, aucun fichier orphelin.
  it('forment un catalogue de visages complets', () => {
    const dir = join(__dirname, '../assets/portraits/src');
    const files = readdirSync(dir).filter((f) => !f.startsWith('.'))
      .map((name) => ({ name, size: imageSize(readFileSync(join(dir, name))) }));
    expect(buildCatalogue(files).visages).toHaveLength(files.length / 3);
  });
});

describe('visagesManquants', () => {
  const v = (id: string): Visage => ({ id, classe: 'sc', genre: 'f', images: { normal: '', action: '', panique: '' } });
  const catalogue = ['an-n-01', 'ma-m-01', 'ro-f-01', 'sc-f-01', 'sc-f-02', 'ro-m-01', 'ma-f-01', 'an-f-01', 'ma-f-02'].map(v);

  it('Nouveaux visages au catalogue : 4 personnages, 9 visages, 5 manquants', () => {
    const persos = ['an-n-01', 'ma-m-01', 'ro-f-01', 'sc-f-01'].map((visage) => ({ visage }));
    expect(visagesManquants(catalogue, persos).map((x) => x.id)).toEqual(['sc-f-02', 'ro-m-01', 'ma-f-01', 'an-f-01', 'ma-f-02']);
  });
  it('Rien à ajouter quand chaque visage a son personnage', () => {
    expect(visagesManquants(catalogue, catalogue.map((x) => ({ visage: x.id })))).toEqual([]);
  });
});
