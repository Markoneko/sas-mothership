# Delta : jets

## MODIFIED Requirements

### Requirement: Tubes nixie
Après ENTRÉE, les tubes nixie du pupitre SHALL grésiller environ 1,5 seconde, puis se figer sur le résultat avant d'afficher le verdict. Chaque tube MUST superposer ses dix chiffres derrière une grille hexagonale, un seul allumé. Avec avantage ou désavantage, deux paires de tubes SHALL tourner et la paire écartée MUST s'éteindre. Les chiffres MUST s'afficher de la même façon sur iPhone, Android et ordinateur, sans police à télécharger. Le résultat MUST être tiré et enregistré avant l'animation.

#### Scenario: Le hasard ne dépend pas de l'animation
- **WHEN** le joueur lance un jet puis ferme la page pendant le grésillement
- **THEN** le jet est déjà dans l'historique, avec son résultat

#### Scenario: Avantage
- **WHEN** le joueur lance avec [+] et obtient 70 et 25 contre 40
- **THEN** la paire 25 reste allumée, la paire 70 s'éteint, et le verdict est « RÉUSSITE »
