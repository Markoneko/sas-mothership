# Spec Delta

## REMOVED Requirements

### Requirement: Modification depuis le téléphone
**Reason**: le bouton Panique et les boutons +1 / −1 de stress disparaissent (recette A, remarques M3 et M7) : la panique vient d'un jet de panique et le stress des règles.
**Migration**: remplacée par « Changement d'état depuis le téléphone » ci-dessous et par la capacité `panique`.

## ADDED Requirements

### Requirement: Changement d'état depuis le téléphone
Le joueur SHALL pouvoir passer le portrait de l'état Normal à l'état Action et inversement depuis le téléphone. L'état Panique MUST venir seulement d'un jet de panique (capacité `panique`), et le stress ne MUST plus se changer par des boutons +1 / −1.

#### Scenario: Action depuis le téléphone
- **WHEN** le joueur appuie sur Action sur son téléphone
- **THEN** le Comlink ouvert sur ce personnage et son pion sur le tableau affichent l'image « action » en moins de 2 secondes

#### Scenario: Pas de panique à la main
- **WHEN** le joueur ouvre sa fiche sur le téléphone
- **THEN** il ne trouve ni bouton Panique ni boutons +1 / −1 de stress
