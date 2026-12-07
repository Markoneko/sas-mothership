# donnees-partie Specification

## Purpose

Garder les personnages d'une partie dans un stockage partagé, pour que Miro et les téléphones lisent et modifient les mêmes données en temps réel.

## Requirements

### Requirement: Accès par lien privé
Chaque personnage SHALL avoir un lien privé, impossible à deviner, qui donne accès à ce personnage uniquement, sans création de compte. Le lien MUST rester valable quand le PJ change d'équipage.

#### Scenario: Ouverture du lien
- **WHEN** un joueur ouvre le lien de son personnage sur un téléphone
- **THEN** il voit ce personnage, et aucun autre

#### Scenario: Lien invalide
- **WHEN** quelqu'un ouvre un lien dont l'identifiant n'existe pas
- **THEN** la page indique « Signal perdu » sans révéler d'autre donnée

#### Scenario: Changement d'équipage
- **WHEN** un PJ rejoint un autre équipage
- **THEN** son ancien lien téléphone ouvre toujours sa fiche

### Requirement: Synchronisation
Une modification d'un personnage SHALL apparaître sur tous les écrans ouverts sur ce personnage en moins de 2 secondes, sans recharger la page.

#### Scenario: Deux écrans
- **WHEN** le stress change sur un écran
- **THEN** l'autre écran affiche la nouvelle valeur en moins de 2 secondes
