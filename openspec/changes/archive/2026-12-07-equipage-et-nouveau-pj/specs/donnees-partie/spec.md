# Spec Delta

## REMOVED Requirements

### Requirement: Partie et personnages
**Reason**: la partie de test (un PJ par visage) est remplacée par l'équipage et la création de PJ (capacité `equipage`).
**Migration**: les PJ de test ne sont pas repris ; chaque joueur crée ses PJ.

## MODIFIED Requirements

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
