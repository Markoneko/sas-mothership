# warden Specification

## Purpose

Le Warden (le meneur de jeu) : reconnu par un mot de passe unique, il gère les missions (Comlink Warden et page Warden du téléphone), voit et modifie toutes les fiches, importe les tables. Un PJ est toujours créé par un joueur.

## Requirements

### Requirement: Mot de passe Warden
Un seul mot de passe Warden SHALL protéger le rôle de Warden, pour tous les tableaux. Tant qu'il n'existe pas, le Comlink SHALL proposer de le choisir ; une fois choisi, il MUST NOT pouvoir être changé depuis l'appli. « JE SUIS LE WARDEN » suivi du bon mot de passe SHALL faire du Comlink le Comlink Warden, et le navigateur SHALL s'en souvenir. Le mot de passe lui-même MUST NOT être enregistré en clair.

#### Scenario: Premier lancement après remise à zéro
- **WHEN** Marko ouvre le Comlink et qu'aucun mot de passe Warden n'existe
- **THEN** le Comlink propose CHOISIR LE MOT DE PASSE WARDEN

#### Scenario: Autre ordinateur
- **WHEN** Marko tape le bon mot de passe dans le Comlink d'un autre ordinateur
- **THEN** ce Comlink devient le Comlink Warden, et le reste aux ouvertures suivantes

#### Scenario: Mauvais mot de passe
- **WHEN** quelqu'un tape un autre mot
- **THEN** le Comlink répond « Mot de passe refusé » et reste un Comlink joueur

### Requirement: Gestes du Warden
Seul le Comlink Warden SHALL proposer, dans un bloc OUTILS WARDEN toujours visible en haut (sans avoir à choisir un PJ) : créer ou relier, renommer, terminer et réactiver la mission ; importer la table de panique et des blessures, les tables du livre et le catalogue d'équipement ; voir les badges des joueurs ; voir tous les PJ de la mission ; charger le scénario de la mission et ouvrir ses onglets PNJ et MATÉRIEL ; supprimer ou déclarer mort un PJ qui n'est pas à lui.

#### Scenario: Terminer sans choisir de PJ
- **WHEN** le Warden ouvre son Comlink sur un tableau dont la mission est en cours, sans toucher aucun PJ
- **THEN** OUTILS WARDEN propose RENOMMER et TERMINER ; une fois terminée, RÉACTIVER

#### Scenario: Mission créée sur le téléphone
- **WHEN** le Warden a créé « Bug Hunt » sur la page Warden du téléphone et ouvre son Comlink Warden sur un tableau sans mission
- **THEN** il peut relier « Bug Hunt » à ce tableau (recette du 20 déc.)

#### Scenario: Tableau sans mission
- **WHEN** un joueur ouvre le Comlink d'un tableau sans mission
- **THEN** il lit « En attente de la mission du Warden » et ne peut pas en créer

#### Scenario: Comlink joueur
- **WHEN** un joueur ouvre le Comlink avec son badge
- **THEN** il ne voit ni les imports, ni le scénario, ni les badges des autres, ni les gestes sur la mission

### Requirement: Fiches des PJ
Le Warden SHALL pouvoir ouvrir et modifier la fiche de chaque PJ de la mission, dans le Comlink Warden et sur la page Warden du téléphone.

#### Scenario: Sur le téléphone
- **WHEN** le Warden touche « Cpl. Davis » sur la page Warden
- **THEN** la fiche de Cpl. Davis s'ouvre et il peut changer ses PV

### Requirement: Le Warden ne crée pas de PJ
Un PJ MUST être créé par un joueur, avec son badge. Le Comlink Warden et la page Warden MUST NOT proposer de créer un PJ.

#### Scenario: Comlink Warden
- **WHEN** le Warden ouvre son Comlink
- **THEN** il ne voit pas « + NOUVEAU PJ »

### Requirement: Plusieurs missions
Le Warden SHALL pouvoir créer une NOUVELLE MISSION à tout moment depuis OUTILS WARDEN, et changer la mission du tableau parmi les missions en cours. Une mission créée sur un tableau sans mission MUST devenir celle du tableau.

#### Scenario: Deux groupes
- **WHEN** le Warden a « Bug Hunt » sur ce tableau et crée « La Tour »
- **THEN** « Bug Hunt » reste la mission du tableau, et « La Tour » apparaît sous CHANGER LA MISSION DU TABLEAU
