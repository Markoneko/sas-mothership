# panique Specification

## Purpose

Gérer la panique d'un PJ selon Mothership 1E (Player's Survival Guide, p. 20-21) : jet de panique, table de panique, conditions et sauvegarde de repos.

## Requirements

### Requirement: Jet de panique
Un jet de panique SHALL tirer un d20 : réussi si le dé est strictement supérieur au stress actuel, panique sinon. Avantage et désavantage MUST s'appliquer comme pour les autres jets. Le jet SHALL rejoindre l'historique des jets.

#### Scenario: Réussi
- **WHEN** le PJ a 8 de stress et le d20 donne 9
- **THEN** le jet de panique est réussi et rien d'autre ne change

#### Scenario: Égalité
- **WHEN** le PJ a 8 de stress et le d20 donne 8
- **THEN** le PJ panique

### Requirement: Jet de panique après un échec critique
Après un échec critique, la fiche SHALL proposer d'office le jet de panique, sur le téléphone comme dans le Comlink, et ne MUST pas permettre d'autre jet tant qu'il n'est pas lancé.

#### Scenario: Échec critique
- **WHEN** le joueur fait 66 sur un jet de Force à 40
- **THEN** la fiche affiche un bouton « JET DE PANIQUE » bien visible, et les autres boutons de jet sont grisés jusqu'à ce qu'il soit lancé

### Requirement: Jet de panique à la demande
Le joueur SHALL pouvoir lancer un jet de panique à tout moment depuis la fiche, quand le Warden le demande, en touchant le picto cerveau puis ENTRÉE. Le jet passe par le mode console ([+] et [–] possibles, pas de compétence) et affiche le texte du trauma pendant le jet.

#### Scenario: Demande du Warden
- **WHEN** le joueur appuie sur le picto cerveau puis sur ENTRÉE, sans échec critique en cours
- **THEN** un jet de panique est lancé

### Requirement: Effet de panique
Quand le PJ panique, la fiche SHALL afficher l'effet de la table de panique correspondant au numéro tiré, et appliquer ses effets chiffrés : variation de stress, hausse du stress minimum, nouvelle condition. Un effet qui demande de tirer deux fois MUST tirer deux autres effets.

#### Scenario: Effet avec stress
- **WHEN** le PJ panique sur un 2 et l'entrée 2 de la table donne +1 stress
- **THEN** l'effet s'affiche et le stress augmente de 1

#### Scenario: Hausse du stress minimum
- **WHEN** l'effet tiré augmente le stress minimum de 1 et le minimum était 2
- **THEN** le stress minimum passe à 3 et le stress ne peut plus descendre sous 3

#### Scenario: Table absente
- **WHEN** le PJ panique et aucune table de panique n'a été importée pour la partie
- **THEN** la fiche affiche « Table de panique vide : demande au Warden de l'importer »

### Requirement: Portrait panique
Le portrait du PJ SHALL passer en état « panique » seulement quand il panique sur un jet de panique. Il MUST revenir en état normal par le bouton « Reprendre ses esprits ».

#### Scenario: Panique visible partout
- **WHEN** le PJ panique depuis le téléphone
- **THEN** le portrait du téléphone, du Comlink et du pion passe en « panique » en moins de 2 secondes

### Requirement: Mot de sécurité
« Reprendre ses esprits » SHALL ouvrir une fenêtre « WHAT IS THE SAFE WORD? » où le joueur tape le mot de sécurité de son PJ, sans tenir compte des majuscules ni des accents. Le bon mot MUST remettre le portrait en état normal ; un mauvais mot laisse le PJ en panique. Une petite croix discrète mais lisible en haut à droite de la fenêtre SHALL permettre de passer outre. Si le PJ n'a pas de mot de sécurité, le bouton remet directement l'état normal.

#### Scenario: Bon mot
- **WHEN** le mot de sécurité du PJ est « Ypsilon » et le joueur tape « ypsilon »
- **THEN** le portrait revient en état normal partout

#### Scenario: Mauvais mot
- **WHEN** le joueur tape « Nostromo » alors que le mot est « Ypsilon »
- **THEN** la fenêtre affiche « Accès refusé » et le PJ reste en panique

#### Scenario: Mot oublié
- **WHEN** le joueur touche la petite croix en haut à droite de la fenêtre
- **THEN** le portrait revient en état normal

### Requirement: Table de panique de la partie
Le Warden SHALL importer depuis le Comlink Warden une seule table de panique pour toute la table, comme les tables du livre. Le même fichier SHALL pouvoir contenir la table des blessures et celle du jet de mort. Elle MUST servir à tous les PJ, embarqués ou libres. L'import MUST refuser un fichier qui n'a pas exactement 20 entrées de panique valides, ou dont les blessures n'ont pas cinq types de 10 lignes. Un ancien fichier, avec la panique seule, MUST rester accepté sans effacer les blessures déjà importées.

#### Scenario: Import valide
- **WHEN** le Warden importe un fichier de 20 entrées valides
- **THEN** la table est enregistrée pour toute la table et sert à tous les PJ

#### Scenario: PJ libre
- **WHEN** un PJ sans mission rate un jet de panique
- **THEN** l'effet est tiré dans la table importée et s'affiche dans la case EFFETS ; sa condition, s'il en a une, s'ajoute à la fiche

#### Scenario: Fichier invalide
- **WHEN** le fichier importé n'a que 19 entrées
- **THEN** l'import est refusé avec un message, et l'ancienne table est gardée

#### Scenario: Panique et blessures ensemble
- **WHEN** le Warden importe le fichier « panique et blessures »
- **THEN** le Comlink confirme 20 effets de panique et 5 types de blessure, et les deux servent à tous les PJ

### Requirement: Conditions
La fiche SHALL afficher la liste des conditions du PJ. Un effet de panique qui donne une condition MUST l'ajouter à la liste, et le joueur SHALL pouvoir retirer une condition soignée.

#### Scenario: Condition retirée
- **WHEN** le joueur retire la condition « Cauchemars »
- **THEN** elle disparaît de la fiche sur le téléphone et dans le Comlink

### Requirement: Sauvegarde de repos
Le joueur SHALL pouvoir faire une sauvegarde de repos, lancée sur sa pire sauvegarde. Réussie, elle MUST baisser le stress du chiffre des unités du dé, sans descendre sous le stress minimum ; ratée, elle ajoute 1 stress.

#### Scenario: Repos réussi
- **WHEN** la pire sauvegarde est 30, le stress 12, et le dé donne 24
- **THEN** le stress passe à 8

#### Scenario: Repos raté
- **WHEN** la pire sauvegarde est 30, le stress 12, et le dé donne 56
- **THEN** le stress passe à 13
