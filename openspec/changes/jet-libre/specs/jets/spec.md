## ADDED Requirements

### Requirement: Jet libre
La touche DÉS du pupitre SHALL permettre de lancer 1d5, 1d10, 2d10, 1d20, 1d100 ou une formule `NdF+B` (1 à 10 dés, 2 à 100 faces, bonus facultatif). Les tubes nixie MUST afficher le total ; l'historique SHALL montrer la formule, chaque dé et le total. Un jet libre ne MUST jamais changer le stress ni déclencher de jet de panique.

#### Scenario: Durée d'un effet
- **WHEN** le joueur touche DÉS, saisit « 2d10+1 » et obtient 4 et 7
- **THEN** les tubes affichent 12 et l'historique « 2d10+1 : 4 + 7 + 1 = 12 », et son stress ne change pas

#### Scenario: Formule invalide
- **WHEN** le joueur saisit « 2x10 »
- **THEN** ENTRÉE reste grisée et le pupitre indique le format attendu

### Requirement: Message sur le portrait
Après chaque jet, une phrase brève SHALL s'afficher environ 3 secondes sur le portrait, choisie selon la situation (réussite, échec, critique, panique évitée, panique, repos, dégâts, dés) et dans la langue de l'interface.

#### Scenario: Panique évitée
- **WHEN** le joueur réussit un jet de panique
- **THEN** le portrait affiche une phrase comme « Tu gardes ton sang-froid »
