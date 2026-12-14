# equipement Specification

## Purpose

TBD - created by archiving change catalogue-equipement. Update Purpose after archive.

## Requirements

### Requirement: Catalogue du livre
Le catalogue SHALL contenir les armes, les armures et les objets du livre, en résumé : pour une arme son coût, sa portée, ses dégâts, ses coups, sa blessure et son spécial ; pour une armure son coût, ses PA, son O2, sa vitesse et son spécial ; pour un objet son coût et une description courte. Le catalogue MUST être importé une seule fois par le Warden depuis le Comlink et MUST NOT figurer dans le dépôt.

#### Scenario: Import par le Warden
- **WHEN** le Warden importe le fichier du catalogue depuis le Comlink
- **THEN** le Comlink indique le nombre d'armes, d'armures et d'objets importés, et les téléphones peuvent s'en servir

#### Scenario: Pas de catalogue
- **WHEN** aucun catalogue n'a été importé
- **THEN** l'écran matériel propose seulement la saisie libre

### Requirement: Ajouter depuis le catalogue
Dans l'écran matériel, le « + » des armes, des armures et des objets SHALL proposer la liste du catalogue avec une recherche. Choisir une ligne MUST pré-remplir le formulaire, que le joueur peut modifier avant d'ajouter.

#### Scenario: Ajouter un revolver
- **WHEN** le joueur cherche « revol » et choisit le revolver
- **THEN** le formulaire d'arme est rempli (dégâts, munitions 6/6, portée, blessure, compétence Armes à feu) et AJOUTER le met dans ses armes

### Requirement: Payer avec ses crédits
À l'ajout depuis le catalogue, une case « payer » SHALL retirer le coût des crédits du PJ. Elle MUST être grisée si le PJ n'a pas assez de crédits.

#### Scenario: Acheter un revolver
- **WHEN** le joueur a 900 crédits, choisit le revolver (750 cr), coche « payer » et ajoute
- **THEN** il a le revolver et 150 crédits

### Requirement: Dégâts et munitions
Quand une arme est enfoncée en mode console, le pupitre SHALL afficher sa portée, sa blessure, ses munitions, son spécial et, si elle est anti-armure, « AA : ignore et détruit l'armure », avec un bouton RECHARGER et un bouton DÉGÂTS. DÉGÂTS MUST lancer la formule de l'arme (un d10 compte de 1 à 10), montrer le total dans les tubes et l'ajouter aux derniers jets. Un tir avec une arme à chargeur MUST retirer un coup ; chargeur vide, ENTRÉE est grisée et le pupitre affiche « CLIC — chargeur vide ».

#### Scenario: Tir puis dégâts
- **WHEN** le joueur tire au revolver (6/6), réussit, puis touche DÉGÂTS et obtient 4 au d10
- **THEN** le revolver affiche 5/6 et le pupitre « 5 DÉGÂTS »

#### Scenario: Chargeur vide
- **WHEN** le fusil intelligent est à 0/3
- **THEN** ENTRÉE est grisée jusqu'à RECHARGER

### Requirement: Lots de départ complets
À la création, chaque élément du lot tiré SHALL être reconnu : une armure (PA n) devient une armure portée, une arme ou un objet du catalogue arrive complet, « (comme scalpel) » prend les chiffres du scalpel, les coups indiqués sont chargés et le surplus ou les chargeurs vont en réserve dans le matériel.

#### Scenario: Lot de Marine
- **WHEN** le lot tiré est « Armure de combat standard (PA 7); Revolver (12 balles) »
- **THEN** le PJ porte l'armure (PA 7), a un revolver chargé 6/6 et « Munitions Revolver · 6 balles » dans son matériel
