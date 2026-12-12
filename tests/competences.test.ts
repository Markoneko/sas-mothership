import { describe, expect, it } from 'vitest';
import { bonusCompetence, COMPETENCES, competence, debloque, nettoyerCompetences, statutCompetence } from '../src/core/competences';
import { ajouterNote, normaliserFiche, NOTES_MAX } from '../src/core/fiche';
import { competenceDeLArme, lancerJetPrepare, preparerJet } from '../src/core/rules';

describe("arbre des compétences (livre p. 5, validé par Marko)", () => {
  it('compte 42 compétences : 16 Formées, 15 Expert, 11 Maître', () => {
    expect(COMPETENCES).toHaveLength(42);
    expect([1, 2, 3].map((n) => COMPETENCES.filter((c) => c.niveau === n).length)).toEqual([16, 15, 11]);
  });
  it('chaque prérequis existe et est du niveau juste en dessous', () => {
    for (const c of COMPETENCES) for (const p of c.prerequis) expect(competence(p)?.niveau).toBe(c.niveau - 1);
  });
  it('bonus +10, +15, +20', () => {
    expect([bonusCompetence('zoologie'), bonusCompetence('armes-a-feu'), bonusCompetence('commandement')]).toEqual([10, 15, 20]);
  });
  it('un seul prérequis suffit', () => {
    expect(statutCompetence('commandement', ['armes-a-feu'])).toBe('disponible');
    expect(statutCompetence('commandement', ['zoologie'])).toBe('verrouillee');
    expect(statutCompetence('zoologie', [])).toBe('disponible');
    expect(statutCompetence('armes-a-feu', ['armes-a-feu'])).toBe('acquise');
  });
  it('Médecine de terrain ne vient que de Zoologie, et débloque Chirurgie', () => {
    expect(competence('medecine-terrain')?.prerequis).toEqual(['zoologie']);
    expect(debloque('medecine-terrain').map((c) => c.id)).toEqual(['chirurgie']);
  });
  it('ignore les ids inconnus et les doublons', () => {
    expect(nettoyerCompetences(['pirate', 'armes-a-feu', 'zoologie', 'zoologie', 3])).toEqual(['zoologie', 'armes-a-feu']);
  });
});

const fiche = () => normaliserFiche({
  nom: 'Strasius', visage: 'v', stats: { force: 38, vitesse: 41, intellect: 32, combat: 46 },
  competences: ['entrainement-militaire', 'armes-a-feu'],
  armes: [
    { nom: "Fusil d'assaut", degats: '2d10', competence: 'armes-a-feu', munitions: 3, max: 5 },
    { nom: 'Couteau', degats: '1d10', competence: 'corps-a-corps', munitions: 0, max: 0 },
  ],
});

describe('cible d’un jet en mode console', () => {
  it('Combat 46 + Armes à feu → cible 61', () => {
    expect(preparerJet(fiche(), { type: 'carac', cle: 'combat' }, 'armes-a-feu')).toMatchObject({ nom: 'Combat', bonus: 15, cible: 61 });
  });
  it('une compétence que le PJ n’a pas ne compte pas', () => {
    expect(preparerJet(fiche(), { type: 'carac', cle: 'force' }, 'pilotage')).toMatchObject({ competence: '', cible: 38 });
  });
  it("une arme prépare un jet de Combat avec sa compétence si le PJ l'a", () => {
    const f = fiche();
    expect(competenceDeLArme(f, 0)).toBe('armes-a-feu');
    expect(competenceDeLArme(f, 1)).toBe('');
    expect(preparerJet(f, { type: 'arme', index: 0 }, competenceDeLArme(f, 0)))
      .toMatchObject({ cle: 'combat', nom: "Fusil d'assaut (Combat)", cible: 61, arme: "Fusil d'assaut" });
  });
  it("le jet garde l'arme et la compétence dans l'historique", () => {
    const f = fiche();
    const p = preparerJet(f, { type: 'arme', index: 0 }, 'armes-a-feu')!;
    const r = lancerJetPrepare(f, p, 'normal', () => 55, 1);
    expect(r.jets[0]).toMatchObject({ n: 55, cible: 61, ok: true, competence: 'armes-a-feu', arme: "Fusil d'assaut" });
  });
  it('une arme supprimée ne prépare rien', () => {
    expect(preparerJet(fiche(), { type: 'arme', index: 5 })).toBeNull();
  });
});

describe('matériel et journal', () => {
  it('une fiche sans ces champs les reçoit vides', () => {
    expect(normaliserFiche({ nom: 'X', visage: 'v' })).toMatchObject({ titre: '', prenom: '', credits: 0, competences: [], armes: [], materiel: [], journal: [] });
  });
  it('les munitions restent entre 0 et le chargeur', () => {
    const f = normaliserFiche({ nom: 'X', visage: 'v', armes: [{ nom: 'Pistolet', degats: '1d10', competence: 'x', munitions: 9, max: 6 }] });
    expect(f.armes[0]).toMatchObject({ munitions: 6, competence: '' });
  });
  it('une note arrive en tête du journal, datée', () => {
    const j = ajouterNote([{ texte: 'vieille', heure: 1 }], "  Carte d'accès niveau 2 ", 5);
    expect(j[0]).toEqual({ texte: "Carte d'accès niveau 2", heure: 5 });
    expect(ajouterNote(j, '   ')).toBe(j);
    expect(ajouterNote(Array.from({ length: NOTES_MAX }, (_, i) => ({ texte: `n${i}`, heure: i })), 'neuve')).toHaveLength(NOTES_MAX);
  });
});
