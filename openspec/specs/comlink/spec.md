# comlink Specification

## Purpose

Montrer dans le panneau Miro le portrait du PJ en cours, dans son cadre comlink, et permettre d'en changer l'état.

## Requirements

### Requirement: Choix du personnage
Le Comlink SHALL proposer la liste des visages du catalogue et afficher celui qui est choisi.

#### Scenario: Ouverture
- **WHEN** l'utilisateur ouvre le Comlink depuis l'icône de l'app
- **THEN** le premier visage du catalogue est affiché dans l'état normal

### Requirement: Affichage du portrait
Le portrait SHALL s'afficher à sa taille réelle (128×197) dans un cadre de 1 px, sans lissage des pixels.

#### Scenario: Portrait net
- **WHEN** un portrait est affiché
- **THEN** il occupe 130×199 px avec son cadre, pixels nets

### Requirement: Changement d'état
Le Comlink SHALL offrir trois boutons, Normal, Action et Panique, qui changent l'image affichée.

#### Scenario: Passage en panique
- **WHEN** l'utilisateur appuie sur Panique
- **THEN** le portrait affiché devient l'image « panique » du même visage
