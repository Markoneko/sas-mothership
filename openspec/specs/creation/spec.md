# creation Specification

## Purpose

TBD - created by archiving change creation-guidee. Update Purpose after archive.

## Requirements

### Requirement: Dossier de recrutement
La création SHALL commencer par un dossier qui résume les 4 classes (ajustements de stats et sauvegardes, compétences de départ et bonus, réponse au trauma). Un picto cerveau, en haut à droite de chaque étape, MUST rouvrir ce dossier par-dessus l'écran.

#### Scenario: Rappel en cours de création
- **WHEN** le joueur est à l'étape des compétences et touche le picto cerveau
- **THEN** le dossier des 4 classes s'affiche, et FERMER le ramène à son étape sans rien perdre

### Requirement: Dés de création
Le joueur SHALL lancer chaque stat (2d10+25) et chaque sauvegarde (2d10+10) en touchant ses tubes nixie, ligne par ligne. Une ligne lancée MUST garder sa valeur : aucune relance. Le joueur SHALL pouvoir saisir à la place les valeurs de ses propres dés pour une ligne pas encore lancée.

#### Scenario: Pas de relance
- **WHEN** le joueur a lancé sa Force et obtient 31
- **THEN** toucher de nouveau la ligne ne change rien et la Force reste 31

### Requirement: Classe
Le joueur SHALL choisir une classe parmi Marine, Androïde, Scientifique et Teamster. Les stats, les sauvegardes et les blessures max MUST être recalculées selon le livre (Marine : +10 Combat, +10 Corps, +20 Peur, +1 blessure max ; Androïde : +20 Intellect, –10 à une stat choisie, +60 Peur, +1 blessure max ; Scientifique : +10 Intellect, +5 à une stat choisie, +30 Santé mentale ; Teamster : +5 à toutes les stats, +10 à toutes les sauvegardes). Les PV max (1d10+10) SHALL être lancés par le joueur ; le stress MUST commencer à 2, minimum 2.

#### Scenario: Marine
- **WHEN** le joueur a Combat 36, Corps 34, Peur 29 et choisit Marine
- **THEN** il a Combat 46, Corps 44, Peur 49 et 3 blessures max

### Requirement: Compétences de départ
L'étape des compétences SHALL montrer l'arbre du livre avec la classe choisie, sans autre classe proposée. Les compétences de la classe MUST être acquises d'office. Le joueur SHALL choisir ses compétences bonus dans le budget de sa classe ; une compétence Expert ou Maître MUST avoir au moins un prérequis acquis. Les prérequis de la compétence touchée MUST clignoter en vert. Retirer une compétence SHALL retirer celles qui n'ont plus de prérequis.

#### Scenario: Budget du Marine
- **WHEN** un Marine a choisi Armes à feu (Expert)
- **THEN** aucune autre compétence bonus n'est possible et le compteur affiche « 1 Expert »

#### Scenario: Retrait en cascade
- **WHEN** un Scientifique retire Psychologie alors qu'il a Sophontologie
- **THEN** Sophontologie est retirée aussi

### Requirement: Équipement de départ
Le joueur SHALL lancer, ligne par ligne, son lot de départ (1d10, table de sa classe), son trinket (1d100), son patch (1d100) et ses crédits (2d10 × 10). Les textes MUST venir des tables importées une seule fois par le Warden pour toute la table ; sans tables, le joueur SHALL pouvoir écrire son équipement à la main.

#### Scenario: Tables absentes
- **WHEN** le Warden n'a importé aucune table
- **THEN** l'étape affiche les résultats des dés et un champ libre pour l'équipement, et la création continue

### Requirement: Identité et création
La dernière étape SHALL demander le portrait (réservé dès le choix, modifiable), le titre, le nom, le prénom et le mot de sécurité, puis afficher un récapitulatif. CRÉER LE PJ MUST enregistrer le PJ, libre, avec un High Score de 0, et ouvrir sa fiche.

#### Scenario: Création complète
- **WHEN** le joueur termine les 9 étapes et touche CRÉER LE PJ
- **THEN** la fiche du PJ s'ouvre avec ses stats, sauvegardes, compétences, équipement, crédits et trauma
