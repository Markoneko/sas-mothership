// Langue de l'interface (FR / EN), choisie par le petit bouton à droite du bandeau.
// Le choix est gardé sur l'appareil ; au premier lancement, la langue de l'appareil (option B).
// Tout est traduit (proposition interface-anglaise) ; ce que le joueur ou le Warden a saisi reste tel quel.
import { useSyncExternalStore } from 'react';
import type { CaracCle, ClasseCle } from '../core/fiche';
import { competence } from '../core/competences';

export type Langue = 'fr' | 'en';

const CLE = 'sas.langue';
/** Langue de l'appareil, pour le premier lancement (option B) : français si l'appareil est en français, sinon anglais. */
export const langueAppareil = (langues: readonly string[]): Langue =>
  langues.length === 0 || langues[0].toLowerCase().startsWith('fr') ? 'fr' : 'en';

const lue = (): Langue => {
  try {
    const gardee = localStorage.getItem(CLE);
    if (gardee === 'en' || gardee === 'fr') return gardee;
  } catch { /* navigation privée */ }
  return typeof navigator === 'undefined' ? 'fr' : langueAppareil(navigator.languages ?? [navigator.language]);
};
let langue: Langue = lue();
if (typeof document !== 'undefined') document.documentElement.lang = langue;
const abonnes = new Set<() => void>();

export function changerLangue(l: Langue) {
  langue = l;
  try { localStorage.setItem(CLE, l); } catch { /* navigation privée */ }
  document.documentElement.lang = l;
  abonnes.forEach((f) => f());
}

/** Langue en cours, hors React (bulles du tableau Miro). */
export const langueActuelle = (): Langue => langue;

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
  mortDateModele: ['JJ/MM/2126', 'DD/MM/2126'],
  mortConditions: ['Conditions', 'Circumstances'],
  memorial: ['IN MEMORIAM', 'IN MEMORIAM'],
  // Création guidée (proposition interface-anglaise).
  crTitre: ['SAS// NOUVEAU PJ', 'SAS// NEW PC'],
  crRappel: ['Rappel des classes', 'Class reminder'],
  crEtape: ['ÉTAPE {n} / 9', 'STEP {n} / 9'],
  crDossier: ['DOSSIER', 'FILE'],
  crClasse: ['CLASSE', 'CLASS'],
  crCompetences: ['COMPÉTENCES', 'SKILLS'],
  crEquipement: ['ÉQUIPEMENT', 'EQUIPMENT'],
  crIdentite: ['IDENTITÉ', 'IDENTITY'],
  crDossierTitre: ['SAS// DOSSIER DE RECRUTEMENT_', 'SAS// RECRUITMENT FILE_'],
  crDossierListe: ['liste --classes · 4 profils disponibles', 'list --classes · 4 profiles available'],
  crComp: ['COMP.', 'SKILLS'],
  crDossierRegle: ['Formée +10 · Expert +15 · Maître +20. Pour un Expert ou un Maître, il faut au moins un prérequis._', 'Trained +10 · Expert +15 · Master +20. An Expert or Master skill needs at least one prerequisite._'],
  crDossierDispo: ['Ce dossier reste disponible à chaque étape, en haut à droite.', 'This file stays available at every step, top right.'],
  crDossierAria: ['Dossier de recrutement', 'Recruitment file'],
  crFermer: ['FERMER', 'CLOSE'],
  crLancer: ['Lancer', 'Roll'],
  crToucheTubes: ['touche les tubes', 'touch the tubes'],
  crMesDesValeur: ['Valeur de mes dés', 'My dice value'],
  crMesDes: ['mes dés : {v}', 'my dice: {v}'],
  crAnnuler: ['ANNULER', 'CANCEL'],
  crRetour: ['RETOUR', 'BACK'],
  crCommencer: ['COMMENCER', 'START'],
  crSuivant: ['SUIVANT', 'NEXT'],
  crLaisserAppli: ['LAISSER L’APPLI LANCER', 'LET THE APP ROLL'],
  crMesPropresDes: ['J’AI LANCÉ MES PROPRES DÉS (SAISIR)', 'I ROLLED MY OWN DICE (ENTER)'],
  crRecap: ['PV {pv} · {b} blessures max · {c} crédits', 'HP {pv} · {b} max wounds · {c} credits'],
  crLancerLignes: ['Touche les tubes de chaque ligne pour la lancer : {f}. Pas de relance.', 'Touch the tubes of each line to roll it: {f}. No rerolls.'],
  crLancerLignesSimple: ['Touche les tubes de chaque ligne pour la lancer. Pas de relance.', 'Touch the tubes of each line to roll it. No rerolls.'],
  crStatMoins: ['STAT À BAISSER DE 10', 'STAT TO LOWER BY 10'],
  crStatPlus: ['STAT À MONTER DE 5', 'STAT TO RAISE BY 5'],
  crPvMax: ['PV max (1d10 + 10)', 'Max HP (1d10 + 10)'],
  crBlessuresStress: ['Blessures max : {b} · Stress : 2 (minimum 2)', 'Max wounds: {b} · Stress: 2 (minimum 2)'],
  crPrerequis: ['Prérequis (un seul suffit) : {p}', 'Prerequisites (one is enough): {p}'],
  crAucunPrerequis: ['Aucun prérequis.', 'No prerequisite.'],
  crToucheCompetence: ['Touche une compétence pour la prendre ou voir ses prérequis.', 'Touch a skill to take it or see its prerequisites.'],
  crChoisi: ['Choisi', 'Chosen'],
  crAttendu: ['attendu', 'expected'],
  crFormees: ['Formée(s)', 'Trained'],
  crExpert: ['Expert', 'Expert'],
  crMaitre: ['Maître', 'Master'],
  crNiveau1: ['FORMÉE +10', 'TRAINED +10'],
  crNiveau2: ['EXPERT +15', 'EXPERT +15'],
  crNiveau3: ['MAÎTRE +20', 'MASTER +20'],
  crLegendeOfferte: ['offerte par la classe', 'given by the class'],
  crLegendeChoisie: ['choisie', 'chosen'],
  crLegendePrerequis: ['prérequis (clignote)', 'prerequisite (blinking)'],
  crSansTables: ['Le Warden n’a pas encore importé les tables du livre : écris ton équipement à la main.', 'The Warden has not imported the book tables yet: write your equipment by hand.'],
  crLot: ['Lot de départ (1d10, {c})', 'Starting loadout (1d10, {c})'],
  crLotN: ['lot {n}', 'loadout {n}'],
  crCredits: ['Crédits (2d10 × 10)', 'Credits (2d10 × 10)'],
  crEquipLibre: ['Équipement (objets séparés par « ; »)', 'Equipment (items separated by “;”)'],
  // Nouveau PJ (identité et portrait).
  npTitre: ['NOUVEAU PJ', 'NEW PC'],
  npTitreGrade: ['Titre', 'Title'],
  npExGrade: ['Caporal', 'Corporal'],
  npNom: ['Nom', 'Surname'],
  npPrenom: ['Prénom', 'First name'],
  npInitiales: ['Initiales du joueur', 'Player initials'],
  npMot: ['Mot de sécurité', 'Safe word'],
  npMotAide: ['Le mot de sécurité te sortira de la panique. Garde-le pour toi.', 'The safe word will get you out of panic. Keep it to yourself.'],
  npAucunPortrait: ['Aucun portrait libre : demande au Warden d’en ajouter.', 'No free portrait: ask the Warden to add some.'],
  npCreation: ['CRÉATION…', 'CREATING…'],
  npCreer: ['CRÉER LE PJ', 'CREATE THE PC'],
  npConnexion: ['Connexion à la base impossible', 'Cannot reach the database'],
  npPris: ['Ce portrait vient d’être pris', 'This portrait was just taken'],
  npPrisAutre: ['Ce portrait vient d’être pris, choisis-en un autre', 'This portrait was just taken, pick another one'],
  npRefusee: ['Création refusée', 'Creation refused'],
  npIlManque: ['Il manque : {m}', 'Missing: {m}'],
  npManqueNom: ['nom du PJ', 'PC name'],
  npManqueInitiale: ['initiales du joueur', 'player initials'],
  npManquePortrait: ['portrait', 'portrait'],
  npManqueMot: ['mot de sécurité', 'safe word'],
  // Téléphone : accueil, badge, messages.
  mbTitrePage: ['SAS// — fiche', 'SAS// — sheet'],
  mbSignalPerdu: ['SIGNAL PERDU', 'SIGNAL LOST'],
  mbLienPerdu: ['Ce lien ne mène à aucun personnage.', 'This link leads to no character.'],
  mbBadgePerdu: ['Ce badge ne mène à aucun joueur.', 'This badge leads to no player.'],
  mbPJSupprime: ['PJ supprimé.', 'PC deleted.'],
  mbAccueil: ['Accueil', 'Home'],
  mbConnexion: ['Connexion…', 'Connecting…'],
  mbSansBase: ['Base de données non configurée.', 'Database not configured.'],
  mbMonBadge: ['MON BADGE', 'MY BADGE'],
  mbGardeLien: ['Garde ce lien : il ouvre tous tes PJ, sur n’importe quel appareil.', 'Keep this link: it opens all your PCs, on any device.'],
  mbLienCopie: ['LIEN COPIÉ', 'LINK COPIED'],
  mbCopierLien: ['COPIER LE LIEN', 'COPY THE LINK'],
  mbModifRefusee: ['Modification refusée', 'Change refused'],
  mbMesPJ: ['MES PJ', 'MY PCs'],
  mbPJ: ['PJ', 'PC'],
  mbNouveauPJ: ['+ NOUVEAU PJ', '+ NEW PC'],
  mbManqueNom: ['Il manque ton nom ou tes initiales', 'Your name or initials are missing'],
  mbReprendre: ['REPRENDRE MON BADGE', 'RESUME MY BADGE'],
  mbCreerBadge: ['CRÉER MON BADGE', 'CREATE MY BADGE'],
  mbSansBadge: ['PJ SANS BADGE', 'PC WITHOUT BADGE'],
  mbBadgeAide: ['Le badge est ton lien personnel : il ouvre tous tes PJ, sur n’importe quel appareil. Un PJ sans badge pourra y être rattaché plus tard.', 'The badge is your personal link: it opens all your PCs, on any device. A PC without a badge can be linked to it later.'],
  mbTonNom: ['Ton nom', 'Your name'],
  mbTesInitiales: ['Tes initiales', 'Your initials'],
  // Comlink du Warden (Miro).
  desTitre: ['Dés', 'Dice'],
  desLibres: ['Dés libres : d5, d10, d20, d100', 'Free dice: d5, d10, d20, d100'],
  desChoisir: ['Touche les dés à lancer, puis ENTRÉE', 'Touch the dice to roll, then ENTER'],
  desResultat: ['TOTAL {n}', 'TOTAL {n}'],
  tableVide: ['Table de panique vide : demande au Warden de l’importer.', 'Empty panic table: ask the Warden to import it.'],
  wdBadges: ['BADGES DES JOUEURS (Warden)', 'PLAYER BADGES (Warden)'],
  wdQrBadge: ['QR code du badge de {n}', 'QR code of {n}’s badge'],
  wdQrFiche: ['QR code de la fiche de {n}', 'QR code of {n}’s sheet'],
  wdManqueEquipage: ['Il manque le nom de l’équipage', 'The crew name is missing'],
  wdEquipageCree: ['Équipage créé', 'Crew created'],
  wdEquipageImpossible: ['Impossible de créer l’équipage', 'Cannot create the crew'],
  wdImportRefuse: ['Import refusé : {r}', 'Import refused: {r}'],
  wdIllisible: ['fichier illisible', 'unreadable file'],
  wdPaniqueImportee: ['Table de panique importée', 'Panic table imported'],
  wdCatalogueImporte: ['Catalogue importé', 'Catalogue imported'],
  wdCompteCatalogue: ['{a} armes, {r} armures, {o} objets', '{a} weapons, {r} armors, {o} items'],
  wdLivreImporte: ['Tables du livre importées', 'Book tables imported'],
  wdPionPose: ['Pion posé', 'Token placed'],
  wdPionDeplace: ['Pion déplacé', 'Token moved'],
  wdPionDeja: ['Pion déjà sur le tableau', 'Token already on the board'],
  wdPionImpossible: ['Impossible de poser le pion', 'Cannot place the token'],
  wdPJTableau: ['PJ DU TABLEAU', 'PCs ON THIS BOARD'],
  wdHorsMiro: ['Aperçu hors Miro : ouvre le Comlink depuis un tableau.', 'Preview outside Miro: open the Comlink from a board.'],
  wdAussiTelephone: ['Les joueurs peuvent aussi créer leur PJ sur leur téléphone et embarquer dans l’équipage du tableau.', 'Players can also create their PC on their phone and board the crew of this board.'],
  wdSupprime: ['{n} supprimé', '{n} deleted'],
  wdPoser: ['POSER LE PION (ou glisse le portrait sur le tableau)', 'PLACE THE TOKEN (or drag the portrait onto the board)'],
  wdTablePanique: ['TABLE DE PANIQUE', 'PANIC TABLE'],
  wd20Entrees: ['20 entrées', '20 entries'],
  wdVide: ['vide', 'empty'],
  wdImporter: ['importer un fichier', 'import a file'],
  wdTablesLivre: ['TABLES DU LIVRE (création)', 'BOOK TABLES (creation)'],
  wdImportees: ['importées', 'imported'],
  wdAbsentes: ['absentes', 'missing'],
  wdCatalogue: ['CATALOGUE D’ÉQUIPEMENT', 'EQUIPMENT CATALOGUE'],
  wdAbsent: ['absent', 'missing'],
  wdEquipageDisparu: ['ÉQUIPAGE DU TABLEAU : {n} A DISPARU', 'CREW OF THIS BOARD: {n} HAS VANISHED'],
  wdEquipageAucun: ['ÉQUIPAGE DU TABLEAU : AUCUN', 'CREW OF THIS BOARD: NONE'],
  wdNomEquipage: ['Nom de l’équipage', 'Crew name'],
  wdCreerEquipage: ['CRÉER L’ÉQUIPAGE (Warden)', 'CREATE THE CREW (Warden)'],
  wdFacultatif: ['Facultatif : les PJ peuvent rester libres. Un équipage regroupe ceux qui jouent ensemble sur ce tableau.', 'Optional: PCs can stay free. A crew gathers those who play together on this board.'],
  wdReactiver: ['Pour le réactiver plutôt, ouvre le menu du bandeau.', 'To reactivate it instead, open the banner menu.'],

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
