# Spec Delta

## Purpose
Donner à chaque PJ une fiche complète, remplie à la main, identique sur le téléphone et dans le Comlink.

## ADDED Requirements

### Requirement: Contenu de la fiche
La fiche d'un PJ SHALL contenir son nom, sa classe, ses 4 stats (Force, Vitesse, Intellect, Combat), ses 3 sauvegardes (Santé mentale, Peur, Corps), ses PV actuels et max, ses blessures actuelles et max, et son stress.

#### Scenario: Fiche affichée
- **WHEN** le joueur ouvre la fiche de son PJ sur le téléphone ou dans le Comlink
- **THEN** il voit toutes ces valeurs sans défilement horizontal

### Requirement: Saisie à la main
Le joueur SHALL pouvoir modifier chaque valeur de la fiche. Les stats et sauvegardes MUST rester entre 0 et 99, les PV et blessures entre 0 et leur max, et le stress entre 2 et 20.

#### Scenario: Valeur hors bornes
- **WHEN** le joueur saisit 120 en Force
- **THEN** la Force enregistrée est 99

### Requirement: Synchronisation de la fiche
Une modification de la fiche SHALL être visible sur l'autre écran (téléphone ou Comlink) en moins de 2 secondes.

#### Scenario: Modification sur le téléphone
- **WHEN** le joueur passe ses PV de 12 à 9 sur son téléphone
- **THEN** le Comlink ouvert sur ce PJ affiche 9 PV en moins de 2 secondes

#### Scenario: Ancienne fiche de test
- **WHEN** on ouvre un PJ créé avant cette proposition
- **THEN** sa fiche s'affiche avec des valeurs par défaut au lieu d'une erreur
