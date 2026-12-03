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

### Requirement: États du portrait
Le Comlink SHALL offrir deux boutons, Normal et Action, qui changent l'image affichée. L'image « panique » MUST venir seulement d'un jet de panique, et le bouton « Reprendre ses esprits » SHALL ramener l'état normal (capacité `panique`, mot de sécurité).

#### Scenario: Passage en action
- **WHEN** l'utilisateur appuie sur Action
- **THEN** le portrait affiché devient l'image « action » du même visage

#### Scenario: Retour au calme dans le Comlink
- **WHEN** le PJ est en panique et l'utilisateur appuie sur « Reprendre ses esprits » puis donne le mot de sécurité
- **THEN** le portrait revient à l'image « normal »
