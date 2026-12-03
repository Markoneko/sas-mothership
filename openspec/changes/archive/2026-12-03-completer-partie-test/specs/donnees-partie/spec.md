## MODIFIED Requirements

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
