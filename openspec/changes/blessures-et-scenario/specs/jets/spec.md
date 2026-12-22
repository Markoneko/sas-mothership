# Spec Delta

## ADDED Requirements

### Requirement: Révélation à la fin du tirage
Le résultat d'un jet et ses suites (stress, panique, portrait, derniers jets) SHALL être enregistrés dès ENTRÉE, mais la fiche où le jet est lancé MUST garder l'affichage d'avant jusqu'à la fin du tirage des tubes. Si le stress monte, sa jauge SHALL alors clignoter en rouge et le pupitre afficher l'ancien et le nouveau stress.

#### Scenario: Suspense
- **WHEN** le PJ a 7 de stress et rate un jet
- **THEN** la jauge affiche 7 pendant tout le tirage, puis 8 avec un éclat rouge et « STRESS 7 ▸ 8 »

#### Scenario: Page fermée pendant le tirage
- **WHEN** le joueur ferme la page pendant que les tubes tournent
- **THEN** à la réouverture, la fiche affiche le jet et 8 de stress
