// Compétences (capacité « fiche-personnage »), d'après l'arbre du Player's Survival Guide 1E, p. 5.
// Liens validés par Marko le 12 déc. 2026 : gestion_projet/arbre-competences.md.
// Seuls les noms et les liens sont ici (mécanique du jeu), aucun texte du livre.

/** 1 Formée (+10), 2 Expert (+15), 3 Maître (+20). */
export type Niveau = 1 | 2 | 3;

export interface Competence {
  id: string;
  nom: string;
  /** Nom anglais (celui du livre), pour l'interface en anglais. */
  en: string;
  niveau: Niveau;
  /** Il suffit d'avoir UN de ces prérequis. Vide pour une Formée. */
  prerequis: string[];
}

export const BONUS_NIVEAU: Record<Niveau, number> = { 1: 10, 2: 15, 3: 20 };

const c = (id: string, nom: string, en: string, niveau: Niveau, prerequis: string[] = []): Competence =>
  ({ id, nom, en, niveau, prerequis });

export const COMPETENCES: readonly Competence[] = [
  // Formées (+10)
  c('linguistique', 'Linguistique', 'Linguistics', 1),
  c('zoologie', 'Zoologie', 'Zoology', 1),
  c('botanique', 'Botanique', 'Botany', 1),
  c('geologie', 'Géologie', 'Geology', 1),
  c('equip-industriel', 'Équipement industriel', 'Industrial Equipment', 1),
  c('bricolage', 'Bricolage', 'Jury-Rigging', 1),
  c('chimie', 'Chimie', 'Chemistry', 1),
  c('informatique', 'Informatique', 'Computers', 1),
  c('gravite-zero', 'Gravité zéro', 'Zero-G', 1),
  c('mathematiques', 'Mathématiques', 'Mathematics', 1),
  c('art', 'Art', 'Art', 1),
  c('archeologie', 'Archéologie', 'Archaeology', 1),
  c('theologie', 'Théologie', 'Theology', 1),
  c('entrainement-militaire', 'Entraînement militaire', 'Military Training', 1),
  c('debrouille', 'Débrouille', 'Rimwise', 1),
  c('athletisme', 'Athlétisme', 'Athletics', 1),
  // Expert (+15)
  c('psychologie', 'Psychologie', 'Psychology', 2, ['linguistique', 'zoologie']),
  c('pathologie', 'Pathologie', 'Pathology', 2, ['zoologie', 'botanique']),
  c('medecine-terrain', 'Médecine de terrain', 'Field Medicine', 2, ['zoologie']),
  c('ecologie', 'Écologie', 'Ecology', 2, ['botanique', 'geologie']),
  c('extraction-miniere', 'Extraction minière', 'Asteroid Mining', 2, ['geologie', 'equip-industriel']),
  c('reparation-meca', 'Réparation mécanique', 'Mechanical Repair', 2, ['equip-industriel', 'bricolage']),
  c('explosifs', 'Explosifs', 'Explosives', 2, ['bricolage', 'chimie', 'entrainement-militaire']),
  c('pharmacologie', 'Pharmacologie', 'Pharmacology', 2, ['chimie']),
  c('piratage', 'Piratage', 'Hacking', 2, ['informatique']),
  c('pilotage', 'Pilotage', 'Piloting', 2, ['gravite-zero']),
  c('physique', 'Physique', 'Physics', 2, ['mathematiques']),
  c('mysticisme', 'Mysticisme', 'Mysticism', 2, ['art', 'archeologie', 'theologie']),
  c('survie', 'Survie', 'Wilderness Survival', 2, ['botanique', 'entrainement-militaire']),
  c('armes-a-feu', 'Armes à feu', 'Firearms', 2, ['entrainement-militaire', 'debrouille']),
  c('corps-a-corps', 'Corps à corps', 'Hand-to-Hand Combat', 2, ['entrainement-militaire', 'debrouille', 'athletisme']),
  // Maître (+20)
  c('sophontologie', 'Sophontologie', 'Sophontology', 3, ['psychologie']),
  c('exobiologie', 'Exobiologie', 'Xenobiology', 3, ['pathologie']),
  c('chirurgie', 'Chirurgie', 'Surgery', 3, ['pathologie', 'medecine-terrain']),
  c('planetologie', 'Planétologie', 'Planetology', 3, ['ecologie', 'extraction-miniere']),
  c('robotique', 'Robotique', 'Robotics', 3, ['reparation-meca']),
  c('ingenierie', 'Ingénierie', 'Engineering', 3, ['reparation-meca']),
  c('cybernetique', 'Cybernétique', 'Cybernetics', 3, ['reparation-meca']),
  c('ia', 'Intelligence artificielle', 'Artificial Intelligence', 3, ['piratage']),
  c('hyperespace', 'Hyperespace', 'Hyperspace', 3, ['pilotage', 'physique', 'mysticisme']),
  c('xenoesoterisme', 'Xénoésotérisme', 'Xenoesotericism', 3, ['mysticisme']),
  c('commandement', 'Commandement', 'Command', 3, ['pilotage', 'armes-a-feu']),
];

const PAR_ID = new Map(COMPETENCES.map((x) => [x.id, x]));

export const competence = (id: string): Competence | undefined => PAR_ID.get(id);

/** Bonus d'une compétence (0 si l'id est inconnu). */
export const bonusCompetence = (id: string): number => {
  const x = PAR_ID.get(id);
  return x ? BONUS_NIVEAU[x.niveau] : 0;
};

/** Garde les ids connus, sans doublon, dans l'ordre de l'arbre. */
export const nettoyerCompetences = (ids: unknown): string[] => {
  const set = new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []);
  return COMPETENCES.filter((x) => set.has(x.id)).map((x) => x.id);
};

/** Compétences que celle-ci débloque (celles dont elle est un prérequis). */
export const debloque = (id: string): Competence[] => COMPETENCES.filter((x) => x.prerequis.includes(id));

export type Statut = 'acquise' | 'disponible' | 'verrouillee';

/** Acquise, disponible (Formée, ou un prérequis acquis suffit) ou verrouillée. */
export function statutCompetence(id: string, acquises: readonly string[]): Statut {
  if (acquises.includes(id)) return 'acquise';
  const x = PAR_ID.get(id);
  if (!x) return 'verrouillee';
  return x.prerequis.length === 0 || x.prerequis.some((p) => acquises.includes(p)) ? 'disponible' : 'verrouillee';
}
