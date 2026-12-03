# donnees-partie Specification

## Purpose

Garder les personnages d'une partie dans un stockage partagé, pour que Miro et les téléphones lisent et modifient les mêmes données en temps réel.

## Requirements

### Requirement: Partie et personnages
Une partie SHALL regrouper des personnages ; chaque personnage a au minimum un nom, un visage du catalogue, un état de portrait et un stress (2 à 20). À l'ouverture du Comlink, la partie liée au tableau SHALL recevoir un personnage de test pour chaque visage du catalogue qui n'en a pas encore.

#### Scenario: Partie de test
- **WHEN** le MJ crée une partie de test depuis le Comlink
- **THEN** la partie contient un personnage par visage du catalogue, en état normal, stress 2

#### Scenario: Nouveaux visages au catalogue
- **WHEN** la partie a 4 personnages et le catalogue compte 9 visages
- **AND** le Warden ouvre le Comlink
- **THEN** 5 personnages de test sont ajoutés, un par visage manquant
- **AND** les 4 personnages existants ne changent pas

#### Scenario: Rien à ajouter
- **WHEN** chaque visage du catalogue a déjà son personnage
- **THEN** la partie ne change pas

#### Scenario: Deux Comlinks ouverts en même temps
- **WHEN** deux Comlinks complètent la même partie au même moment
- **THEN** chaque visage manquant n'a qu'un seul personnage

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
