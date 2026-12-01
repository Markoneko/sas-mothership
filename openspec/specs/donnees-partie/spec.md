# donnees-partie Specification

## Purpose

Garder les personnages d'une partie dans un stockage partagé, pour que Miro et les téléphones lisent et modifient les mêmes données en temps réel.

## Requirements

### Requirement: Partie et personnages
Une partie SHALL regrouper des personnages ; chaque personnage a au minimum un nom, un visage du catalogue, un état de portrait et un stress (2 à 20).

#### Scenario: Partie de test
- **WHEN** le MJ crée une partie de test depuis le Comlink
- **THEN** la partie contient un personnage par visage du catalogue, en état normal, stress 2

### Requirement: Accès par lien privé
Chaque personnage SHALL avoir un lien privé, impossible à deviner, qui donne accès à ce personnage uniquement, sans création de compte.

#### Scenario: Ouverture du lien
- **WHEN** un joueur ouvre le lien de son personnage sur un téléphone
- **THEN** il voit ce personnage, et aucun autre

#### Scenario: Lien invalide
- **WHEN** quelqu'un ouvre un lien dont l'identifiant n'existe pas
- **THEN** la page indique « Signal perdu » sans révéler d'autre donnée

### Requirement: Synchronisation
Une modification d'un personnage SHALL apparaître sur tous les écrans ouverts sur ce personnage en moins de 2 secondes, sans recharger la page.

#### Scenario: Deux écrans
- **WHEN** le stress change sur un écran
- **THEN** l'autre écran affiche la nouvelle valeur en moins de 2 secondes
