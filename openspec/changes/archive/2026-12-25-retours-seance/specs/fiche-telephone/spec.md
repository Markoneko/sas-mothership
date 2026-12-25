# Delta : fiche-telephone

## MODIFIED Requirements

### Requirement: Changement d'état depuis le téléphone
Le joueur SHALL pouvoir passer le portrait de l'état Normal à l'état Action et inversement depuis le téléphone. L'état Panique MUST venir seulement d'un jet de panique (capacité `panique`).

#### Scenario: Action depuis le téléphone
- **WHEN** le joueur appuie sur Action sur son téléphone
- **THEN** le Comlink ouvert sur ce personnage et son pion sur le tableau affichent l'image « action » en moins de 2 secondes

#### Scenario: Pas de panique à la main
- **WHEN** le joueur ouvre sa fiche sur le téléphone
- **THEN** il ne trouve pas de bouton pour passer son portrait en panique
