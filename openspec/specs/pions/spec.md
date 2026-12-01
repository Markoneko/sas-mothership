# pions Specification

## Purpose

Représenter un PJ sur le tableau Miro par son portrait, et garder ce pion cohérent avec le Comlink.

## Requirements

### Requirement: Poser le pion
Le Comlink SHALL offrir un bouton « Poser le pion » qui place sur le tableau, au centre de la vue, l'image du visage choisi dans son état courant.

#### Scenario: Premier pion
- **WHEN** l'utilisateur appuie sur « Poser le pion » pour un visage qui n'a pas encore de pion
- **THEN** une image du portrait apparaît au centre de la vue du tableau

#### Scenario: Pion déjà posé
- **WHEN** le visage choisi a déjà un pion sur le tableau
- **THEN** aucun deuxième pion n'est créé et la vue se centre sur le pion existant

### Requirement: Pion synchronisé
Quand l'état change dans le Comlink, le pion du même visage SHALL afficher la nouvelle image, à la même position et à la même taille.

#### Scenario: Panique visible sur le tableau
- **WHEN** l'utilisateur passe un visage en Panique alors que son pion est posé
- **THEN** le pion sur le tableau montre l'image « panique », sans avoir bougé

### Requirement: Sélection d'un pion
Sélectionner un pion sur le tableau pendant que le Comlink est ouvert SHALL afficher son visage et son état dans le Comlink.

#### Scenario: Clic sur un pion
- **WHEN** l'utilisateur sélectionne le pion de l'androïde
- **THEN** le Comlink affiche l'androïde dans l'état de ce pion
