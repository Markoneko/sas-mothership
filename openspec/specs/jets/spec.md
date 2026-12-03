# jets Specification

## Purpose

Lancer depuis la fiche les jets d100 de Mothership 1E (Player's Survival Guide, p. 18-19).

## Requirements

### Requirement: Lancer un jet
Le joueur SHALL pouvoir lancer un jet d100 sur une stat ou une sauvegarde depuis la fiche, en choisissant avant le jet : avantage [+], désavantage [–] ou aucun, et un bonus de compétence de +0, +10, +15 ou +20.

#### Scenario: Jet simple
- **WHEN** le joueur appuie sur Force (40) sans option
- **THEN** un d100 de 00 à 99 est tiré et comparé à la cible 40

### Requirement: Nom du jet
Chaque bouton de jet SHALL porter le nom de la stat ou de la sauvegarde et sa valeur, et le résultat MUST rappeler ce nom, pour que le joueur sache toujours quel jet il a fait.

#### Scenario: Résultat nommé
- **WHEN** le joueur lance un jet de Peur (34) et obtient 51
- **THEN** le résultat affiche « Peur », 51 contre 34, et « Échec »

### Requirement: Réussite et échec
Un jet SHALL réussir si le dé est strictement inférieur à la cible (valeur + bonus). Un résultat de 90 à 99 MUST toujours être un échec.

#### Scenario: Réussite
- **WHEN** le dé donne 39 contre une cible de 40
- **THEN** le jet est une réussite

#### Scenario: 90-99 toujours un échec
- **WHEN** le dé donne 92 contre une cible de 105
- **THEN** le jet est un échec

### Requirement: Critiques
Un double (00, 11, 22…) SHALL être un critique : réussite critique si le jet réussit, échec critique sinon. 00 MUST toujours être une réussite critique et 99 toujours un échec critique.

#### Scenario: 00 contre une cible nulle
- **WHEN** le dé donne 00 contre une cible de 0
- **THEN** le jet est une réussite critique

#### Scenario: Échec critique
- **WHEN** le dé donne 66 contre une cible de 40
- **THEN** le jet est un échec critique et la fiche affiche « Jet de panique obligatoire »

### Requirement: Avantage et désavantage
Avec avantage, deux d100 SHALL être tirés et le meilleur gardé ; avec désavantage, le pire. Si le joueur coche les deux, ils MUST s'annuler et un seul dé est tiré.

#### Scenario: Avantage
- **WHEN** le joueur lance avec avantage et obtient 70 et 25 contre une cible de 40
- **THEN** le jet garde 25 et réussit

### Requirement: Stress sur échec
Un jet raté, sur une stat comme sur une sauvegarde, SHALL ajouter 1 au stress du PJ, sans dépasser 20.

#### Scenario: Sauvegarde ratée
- **WHEN** le joueur rate une sauvegarde de Peur avec un stress de 5
- **THEN** son stress passe à 6

### Requirement: Stress au-delà de 20
Le stress ne MUST jamais dépasser 20. Chaque point de stress gagné au-delà de 20 SHALL être retiré à une stat ou une sauvegarde choisie par le joueur (livre p. 20 : « la plus pertinente ») ; la fiche propose par défaut celle du jet raté. Cette règle vaut pour tout gain de stress, y compris ceux de la panique (proposition B).

#### Scenario: Peur ratée à 20 de stress
- **WHEN** le joueur a 20 de stress et rate une sauvegarde de Peur (34)
- **THEN** son stress reste à 20, la fiche lui demande où retirer 1 point en proposant Peur, et s'il valide, sa Peur passe à 33

#### Scenario: Autre choix du joueur
- **WHEN** dans la même situation, le joueur choisit Santé mentale au lieu de Peur
- **THEN** sa Santé mentale baisse de 1 et sa Peur reste à 34

### Requirement: Historique des jets
Les 10 derniers jets du PJ SHALL s'afficher, du plus récent au plus ancien, sur le téléphone et dans le Comlink, chacun avec son heure en petit, le nom de la stat ou sauvegarde, le dé, la cible, réussite ou échec et critique. Un nouveau jet MUST apparaître sur l'autre écran en moins de 2 secondes.

#### Scenario: Jet depuis le téléphone
- **WHEN** le joueur lance un jet sur son téléphone
- **THEN** le Comlink ouvert sur ce PJ affiche ce jet en tête de l'historique en moins de 2 secondes

#### Scenario: Onzième jet
- **WHEN** le PJ a déjà 10 jets dans son historique et en lance un nouveau
- **THEN** le plus ancien disparaît et l'historique compte toujours 10 jets
