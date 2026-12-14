// Langue de l'interface (FR / EN), choisie par le petit bouton à droite du bandeau.
// Le choix est gardé sur l'appareil. Seuls le bandeau, la fiche, le matériel et l'arbre sont traduits
// (backlog n° 56 pour le reste). Ce que le joueur a saisi et la table de panique restent tels quels.
import { useSyncExternalStore } from 'react';
import type { CaracCle, ClasseCle } from '../core/fiche';
import { competence } from '../core/competences';

export type Langue = 'fr' | 'en';

const CLE = 'sas.langue';
const lue = (): Langue => {
  try { return localStorage.getItem(CLE) === 'en' ? 'en' : 'fr'; } catch { return 'fr'; }
};
let langue: Langue = lue();
const abonnes = new Set<() => void>();

export function changerLangue(l: Langue) {
  langue = l;
  try { localStorage.setItem(CLE, l); } catch { /* navigation privée */ }
  document.documentElement.lang = l;
  abonnes.forEach((f) => f());
}

export const useLangue = (): Langue =>
  useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => langue);

const TXT = {
  titre: ['TITRE', 'TITLE'],
  nom: ['NOM', 'SURNAME'],
  prenom: ['PRÉNOM', 'FIRST NAME'],
  highScore: ['HIGH SCORE', 'HIGH SCORE'],
  credits: ['CRÉDITS', 'CREDITS'],
  materielJournal: ['Matériel et journal', 'Gear and log'],
  jetPanique: ['Jet de panique', 'Panic check'],
  trauma: ['TRAUMA', 'TRAUMA'],
  effets: ['EFFETS DE PANIQUE', 'PANIC EFFECTS'],
  aucun: ['aucun', 'none'],
  sansClasse: ['SANS CLASSE', 'NO CLASS'],
  sauvegardes: ['SAUVEGARDES', 'SAVES'],
  stats: ['STATS', 'STATS'],
  pv: ['PV', 'HP'],
  blessures: ['BLESSURES', 'WOUNDS'],
  stress: ['STRESS', 'STRESS'],
  max: ['max', 'max'],
  min: ['min', 'min'],
  avantage: ['[+] AVANTAGE', '[+] ADVANTAGE'],
  desavantage: ['[–] DÉSAVANTAGE', '[–] DISADVANTAGE'],
  competences: ['COMPÉTENCES', 'SKILLS'],
  aucuneCompetence: ['Aucune compétence : ajoute-les dans « Modifier la fiche ».', 'No skills yet: add them in “Edit sheet”.'],
  arbre: ['Arbre des compétences', 'Skill tree'],
  entree: ['⏎ ENTRÉE', '⏎ ENTER'],
  armes: ['ARMES', 'WEAPONS'],
  aucuneArme: ['Aucune arme : ajoute-les dans Matériel.', 'No weapons: add them in Gear.'],
  derniersJets: ['DERNIERS JETS', 'LAST ROLLS'],
  modifier: ['MODIFIER LA FICHE', 'EDIT SHEET'],
  terminer: ['TERMINER', 'DONE'],
  choisirSource: ['Touche une sauvegarde, une stat ou une arme.', 'Tap a save, a stat or a weapon.'],
  pret: ['PRÊT', 'READY'],
  cible: ['CIBLE', 'TARGET'],
  reussiteCrit: ['RÉUSSITE CRITIQUE', 'CRITICAL SUCCESS'],
  reussite: ['RÉUSSITE', 'SUCCESS'],
  echecCrit: ['ÉCHEC CRITIQUE', 'CRITICAL FAILURE'],
  echec: ['ÉCHEC', 'FAILURE'],
  sangFroid: ['SANG-FROID', 'KEPT COOL'],
  panique: ['PANIQUE !', 'PANIC!'],
  paniqueLigne: ['PANIQUE · d20 contre ton stress ({s}) : au-dessus de {s}, tu gardes ton sang-froid.', 'PANIC · d20 against your stress ({s}): above {s}, you keep your cool.'],
  reposLigne: ['REPOS · {n} {v} (ta pire sauvegarde) : réussi, le stress baisse.', 'REST · {n} {v} (your worst save): success lowers stress.'],
  paniqueObligatoire: ['Échec critique : jet de panique obligatoire. Touche le cerveau puis ENTRÉE.', 'Critical failure: panic check required. Tap the brain, then ENTER.'],
  repos: ['REPOS', 'REST'],
  reprendre: ['REPRENDRE SES ESPRITS', 'REGAIN COMPOSURE'],
  normal: ['NORMAL', 'NORMAL'],
  action: ['ACTION', 'ACTION'],
  contre: ['contre', 'vs'],
  stressTrop: ['Stress au maximum : retire {n} point(s) à une stat ou une sauvegarde.', 'Stress maxed out: remove {n} point(s) from a stat or save.'],
  valider: ['VALIDER', 'CONFIRM'],
  conditions: ['CONDITIONS', 'CONDITIONS'],
  retirer: ['Retirer', 'Remove'],
  // Édition
  classe: ['Classe', 'Class'],
  motSecurite: ['MOT DE SÉCURITÉ', 'SAFE WORD'],
  voir: ['VOIR', 'SHOW'],
  cacher: ['CACHER', 'HIDE'],
  competencesEdition: ['Touche une compétence pour l’ajouter ou la retirer.', 'Tap a skill to add or remove it.'],
  // Matériel
  retourFiche: ['← FICHE', '← SHEET'],
  materielTitre: ['MATÉRIEL & JOURNAL', 'GEAR & LOG'],
  materiel: ['MATÉRIEL', 'GEAR'],
  objet: ['Objet', 'Item'],
  detail: ['Précision', 'Detail'],
  ajouter: ['AJOUTER', 'ADD'],
  degats: ['Dégâts', 'Damage'],
  competence: ['Compétence', 'Skill'],
  competenceArme: ['Compétence de l’arme (enfoncée d’office à l’attaque si le PJ l’a)', 'Weapon skill (pressed automatically on attack if the PC has it)'],
  aucune: ['aucune', 'none'],
  munitions: ['Munitions', 'Ammo'],
  chargeur: ['Chargeur', 'Magazine'],
  nouvelleArme: ['NOUVELLE ARME', 'NEW WEAPON'],
  trinket: ['TRINKET', 'TRINKET'],
  patch: ['PATCH', 'PATCH'],
  journal: ['JOURNAL', 'LOG'],
  nouvelleNote: ['NOUVELLE NOTE', 'NEW NOTE'],
  noter: ['NOTER', 'SAVE NOTE'],
  // Arbre
  arbreTitre: ['ARBRE DES COMPÉTENCES', 'SKILL TREE'],
  forme: ['FORMÉE +10', 'TRAINED +10'],
  expert: ['EXPERT +15', 'EXPERT +15'],
  maitre: ['MAÎTRE +20', 'MASTER +20'],
  acquise: ['Acquise.', 'Acquired.'],
  disponible: ['Disponible : un prérequis est acquis.', 'Available: one prerequisite is acquired.'],
  verrouillee: ['Verrouillée : aucun prérequis acquis.', 'Locked: no prerequisite acquired.'],
  prerequis: ['Prérequis (un seul suffit) : ', 'Prerequisites (one is enough): '],
  aucunPrerequis: ['Aucun prérequis.', 'No prerequisite.'],
  debloque: ['Débloque : ', 'Unlocks: '],
  debloqueRien: ['Ne débloque rien.', 'Unlocks nothing.'],
  legendeAcquise: ['acquise', 'acquired'],
  legendePrerequis: ['prérequis (clignote)', 'prerequisite (blinks)'],
  legendeDebloque: ['débloquée par la sélection', 'unlocked by the selection'],
  consultation: ['Consultation seule : apprendre une compétence en jeu viendra plus tard.', 'Read only: learning a skill in play will come later.'],
  changerLangue: ['Passer en anglais', 'Switch to French'],
  basculerPortrait: ['Toucher le portrait : normal / action', 'Tap the portrait: normal / action'],
  glisserPortrait: ['Toucher : normal / action. Glisser sur le tableau : poser le pion', 'Tap: normal / action. Drag onto the board: place the token'],
  sans: ['sans', 'without'],
  supprimer: ['Supprimer ?', 'Delete?'],
  oui: ['OUI', 'YES'],
  non: ['non', 'no'],
  armure: ['ARMURE', 'ARMOR'],
  pointsArmure: ['Points d’armure (si c’est une armure)', 'Armor points (if it is armor)'],
  ajouterObjet: ['Ajouter un objet', 'Add an item'],
  ajouterArme: ['Ajouter une arme', 'Add a weapon'],
  // Catalogue d'équipement
  armures: ['ARMURES', 'ARMOR'],
  ajouterArmure: ['Ajouter une armure', 'Add armor'],
  nouvelleArmure: ['NOUVELLE ARMURE', 'NEW ARMOR'],
  nouvelObjet: ['NOUVEL OBJET', 'NEW ITEM'],
  catalogue: ['CATALOGUE DU LIVRE', 'RULEBOOK CATALOG'],
  chercher: ['Chercher…', 'Search…'],
  catalogueLecture: ['Lecture du catalogue…', 'Reading the catalog…'],
  catalogueAbsent: ['Le Warden n’a pas encore importé le catalogue : saisie libre.', 'The Warden has not imported the catalog yet: free entry.'],
  ouSaisie: ['… ou saisis à la main :', '… or type it in:'],
  portee: ['Portée', 'Range'],
  blessure: ['Blessure', 'Wound'],
  special: ['Spécial', 'Special'],
  aa: ['Anti-armure (AA)', 'Anti-Armor (AA)'],
  aaCourt: ['AA : ignore et détruit l’armure', 'AA: ignores and destroys armor'],
  pa: ['PA', 'AP'],
  rd: ['RD', 'DR'],
  o2: ['O2', 'O2'],
  lourde: ['Lourde : Vitesse [–]', 'Heavy: Speed [-]'],
  porte: ['Portée', 'Worn'],
  detruite: ['Détruite', 'Destroyed'],
  detruiteMaj: ['DÉTRUITE', 'DESTROYED'],
  payer: ['Payer {c} cr (il restera {r} cr)', 'Pay {c}cr ({r}cr left)'],
  pasAssez: ['Pas assez de crédits ({c} cr)', 'Not enough credits ({c}cr)'],
  recharger: ['RECHARGER', 'RELOAD'],
  chargeurVide: ['CLIC — chargeur vide : RECHARGER', 'CLICK — empty magazine: RELOAD'],
  degatsTouche: ['DÉGÂTS', 'DAMAGE'],
  degatsLigne: ['Dégâts {a} : {f}', '{a} damage: {f}'],
  degatsResultat: ['{n} DÉGÂTS', '{n} DAMAGE'],
  degatsIllisibles: ['Dégâts illisibles : corrige la formule dans le matériel', 'Unreadable damage: fix the formula in the gear screen'],
  descriptionVoir: ['Toucher pour la description', 'Tap for the description'],
  // Supprimer un PJ, mort du PJ
  zoneDanger: ['FIN DU PJ', 'END OF THE PC'],
  pjMort: ['LE PJ EST MORT', 'THE PC IS DEAD'],
  ramener: ['RAMENER À LA VIE', 'BRING BACK TO LIFE'],
  supprimerPJ: ['SUPPRIMER CE PJ', 'DELETE THIS PC'],
  mortTitre: ['Le PJ meurt : sa fiche passe en lecture seule et reste dans l’équipage comme mémorial.', 'The PC dies: the sheet becomes read-only and stays in the crew as a memorial.'],
  mortBouton: ['MORT', 'DEAD'],
  supprimerTitre: ['Le PJ disparaît de partout et son portrait redevient libre.', 'The PC vanishes everywhere and the portrait becomes free again.'],
  supprimerBouton: ['SUPPRIMER', 'DELETE'],
  supprimerRefus: ['Suppression refusée (connexion ?)', 'Deletion refused (connection?)'],
  tapeLeNom: ['Tape « {n} » pour confirmer', 'Type “{n}” to confirm'],
  annuler: ['ANNULER', 'CANCEL'],
  mortLe: ['MORT · {d}', 'DEAD · {d}'],
  mortDate: ['Date de la mort', 'Date of death'],
  mortConditions: ['Conditions', 'Circumstances'],
  memorial: ['IN MEMORIAM', 'IN MEMORIAM'],
} satisfies Record<string, [string, string]>;

export type CleTexte = keyof typeof TXT;

/** Texte dans la langue choisie ; {x} est remplacé par vars.x. */
export function t(l: Langue, cle: CleTexte, vars: Record<string, string | number> = {}): string {
  return TXT[cle][l === 'en' ? 1 : 0].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

const CARAC: Record<CaracCle, [string, string]> = {
  force: ['Force', 'Strength'], vitesse: ['Vitesse', 'Speed'], intellect: ['Intellect', 'Intellect'], combat: ['Combat', 'Combat'],
  mental: ['Santé mentale', 'Sanity'], peur: ['Peur', 'Fear'], corps: ['Corps', 'Body'],
};
export const nomCarac = (l: Langue, cle: CaracCle) => CARAC[cle][l === 'en' ? 1 : 0];

const CLASSE: Record<ClasseCle, [string, string, string]> = {
  marine: ['Marine', 'Marine', 'If you panic, each nearby ally makes a Fear save.'],
  androide: ['Androïde', 'Android', 'Nearby allies roll their Fear saves with disadvantage.'],
  scientifique: ['Scientifique', 'Scientist', 'If you fail a Sanity save, each nearby ally gains 1 stress.'],
  teamster: ['Teamster', 'Teamster', 'Once per session, you may roll a panic check with advantage.'],
};
export const nomClasse = (l: Langue, c: ClasseCle) => CLASSE[c][l === 'en' ? 1 : 0];
/** Réponse au trauma en anglais (reformulée, pas le texte du livre) ; en français, celle de src/core/fiche.ts. */
export const traumaEn = (c: ClasseCle) => CLASSE[c][2];

const PORTEE: Record<string, [string, string]> = {
  adjacent: ['Contact', 'Adjacent'], proche: ['Proche', 'Close'], longue: ['Longue', 'Long'], extreme: ['Extrême', 'Extreme'],
};
export const nomPortee = (l: Langue, p: string | undefined) => (p && PORTEE[p] ? PORTEE[p][l === 'en' ? 1 : 0] : '');

export const nomCompetence = (l: Langue, id: string) => {
  const c = competence(id);
  return c ? (l === 'en' ? c.en : c.nom) : id;
};
