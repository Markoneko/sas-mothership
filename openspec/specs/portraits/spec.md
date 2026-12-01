# portraits Specification

## Purpose

Définir comment les portraits de PJ sont nommés, rangés et exposés à l'application, pour que chaque écran trouve le bon visage dans le bon état.

## Requirements

### Requirement: Convention de nommage
Chaque portrait SHALL être nommé `<classe>-<genre>-<numéro>-<état>.<ext>`, en minuscules :
- classe : `ma` (marine), `sc` (scientifique), `an` (androïde), `ro` (routier) ;
- genre : `f`, `m` ou `n` ;
- numéro : deux chiffres, `01` à `99`, qui distingue plusieurs visages d'une même classe et d'un même genre ;
- état : `normal`, `action` ou `panique` ;
- extension : `jpg` ou `png`.

#### Scenario: Nom valide
- **WHEN** un fichier `sc-f-01-panique.jpg` est déposé dans les sources
- **THEN** il est reconnu comme le portrait de la scientifique n° 01 dans l'état panique

#### Scenario: Nom invalide
- **WHEN** un fichier ne suit pas la convention
- **THEN** la génération du catalogue échoue en nommant le fichier fautif

### Requirement: Format des portraits
Chaque portrait SHALL mesurer 128×197 px.

#### Scenario: Mauvaise taille
- **WHEN** un portrait ne mesure pas 128×197 px
- **THEN** la génération du catalogue échoue en indiquant le fichier et sa taille

### Requirement: Visage complet
Un visage (classe, genre, numéro) SHALL avoir ses trois états pour figurer au catalogue.

#### Scenario: État manquant
- **WHEN** un visage n'a que les états normal et action
- **THEN** la génération du catalogue échoue en nommant l'état manquant

### Requirement: Catalogue
L'application SHALL disposer d'un catalogue listant chaque visage avec son identifiant (`<classe>-<genre>-<numéro>`), sa classe, son genre et l'adresse de ses trois images.

#### Scenario: Catalogue de test
- **WHEN** les 12 portraits livrés le 1er décembre 2026 sont dans les sources
- **THEN** le catalogue contient 4 visages, chacun avec 3 images
