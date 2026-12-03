# fiche-telephone Specification

## Purpose

Donner au joueur, sur son téléphone, la fiche de son personnage, synchronisée avec le Comlink et le pion sur le tableau Miro.

## Requirements

### Requirement: Affichage sur téléphone
La page téléphone SHALL afficher le portrait du personnage dans son état courant, son nom et son stress, lisibles sur un écran de 360 px de large sans zoom.

#### Scenario: Ouverture sur téléphone
- **WHEN** le joueur ouvre son lien sur un téléphone
- **THEN** il voit son portrait, son nom et son stress sans défilement horizontal

### Requirement: Lien vers le téléphone
Le Comlink SHALL afficher, pour le personnage choisi, son lien privé et un QR code qui l'ouvre.

#### Scenario: Partage par QR code
- **WHEN** le joueur scanne le QR code affiché dans le Comlink
- **THEN** la fiche de ce personnage s'ouvre sur son téléphone

### Requirement: Changement d'état depuis le téléphone
Le joueur SHALL pouvoir passer le portrait de l'état Normal à l'état Action et inversement depuis le téléphone. L'état Panique MUST venir seulement d'un jet de panique (capacité `panique`), et le stress ne MUST plus se changer par des boutons +1 / −1.

#### Scenario: Action depuis le téléphone
- **WHEN** le joueur appuie sur Action sur son téléphone
- **THEN** le Comlink ouvert sur ce personnage et son pion sur le tableau affichent l'image « action » en moins de 2 secondes

#### Scenario: Pas de panique à la main
- **WHEN** le joueur ouvre sa fiche sur le téléphone
- **THEN** il ne trouve ni bouton Panique ni boutons +1 / −1 de stress
