# fiche-telephone Specification

## Purpose

Donner au joueur, sur son téléphone, la fiche de son personnage, synchronisée avec le Comlink et le pion sur le tableau Miro.

## Requirements

### Requirement: Affichage sur téléphone
La page téléphone SHALL afficher le portrait du personnage dans son état courant, son nom et son stress, lisibles sur un écran de 360 px de large sans zoom.

#### Scenario: Ouverture sur téléphone
- **WHEN** le joueur ouvre son lien sur un téléphone
- **THEN** il voit son portrait, son nom et son stress sans défilement horizontal

### Requirement: Modification depuis le téléphone
Le joueur SHALL pouvoir changer l'état du portrait (Normal, Action, Panique) et son stress (+1, −1, borné entre 2 et 20) depuis le téléphone.

#### Scenario: Panique depuis le téléphone
- **WHEN** le joueur appuie sur Panique sur son téléphone
- **THEN** le Comlink ouvert sur ce personnage et son pion sur le tableau affichent l'image « panique » en moins de 2 secondes

#### Scenario: Stress borné
- **WHEN** le joueur appuie sur +1 avec un stress de 20
- **THEN** le stress reste à 20

### Requirement: Lien vers le téléphone
Le Comlink SHALL afficher, pour le personnage choisi, son lien privé et un QR code qui l'ouvre.

#### Scenario: Partage par QR code
- **WHEN** le joueur scanne le QR code affiché dans le Comlink
- **THEN** la fiche de ce personnage s'ouvre sur son téléphone
