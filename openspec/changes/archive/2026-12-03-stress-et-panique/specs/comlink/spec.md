# Spec Delta

## REMOVED Requirements

### Requirement: Changement d'état
**Reason**: le bouton Panique disparaît : le portrait panique doit rester une surprise (backlog n° 22).
**Migration**: remplacée par « États du portrait » ci-dessous et par la capacité `panique`.

## ADDED Requirements

### Requirement: États du portrait
Le Comlink SHALL offrir deux boutons, Normal et Action, qui changent l'image affichée. L'image « panique » MUST venir seulement d'un jet de panique, et le bouton « Reprendre ses esprits » SHALL ramener l'état normal (capacité `panique`, mot de sécurité).

#### Scenario: Passage en action
- **WHEN** l'utilisateur appuie sur Action
- **THEN** le portrait affiché devient l'image « action » du même visage

#### Scenario: Retour au calme dans le Comlink
- **WHEN** le PJ est en panique et l'utilisateur appuie sur « Reprendre ses esprits » puis donne le mot de sécurité
- **THEN** le portrait revient à l'image « normal »
