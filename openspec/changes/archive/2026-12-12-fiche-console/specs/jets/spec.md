## MODIFIED Requirements

### Requirement: Lancer un jet
Le joueur SHALL pouvoir lancer un jet d100 sur une stat ou une sauvegarde depuis la fiche, en mode console : il touche la stat ou la sauvegarde, choisit s'il le veut avantage [+], désavantage [–] et une compétence, puis appuie sur ENTRÉE.

#### Scenario: Jet simple
- **WHEN** le joueur appuie sur Force (40) puis sur ENTRÉE, sans option
- **THEN** un d100 de 00 à 99 est tiré et comparé à la cible 40

## ADDED Requirements

### Requirement: Mode console
Toucher une source de jet (sauvegarde, stat, arme ou picto cerveau) SHALL griser et bloquer tout le reste de la fiche sauf les sources, [+], [–], les compétences et ENTRÉE. Une touche choisie MUST s'afficher enfoncée et d'une autre couleur. Toucher une autre source SHALL relâcher la précédente ; retoucher la source choisie SHALL quitter le mode console. Le pupitre MUST afficher le calcul de la cible avant le jet.

#### Scenario: Changer de source
- **WHEN** Force est enfoncée et le joueur touche Combat
- **THEN** Force se relâche, Combat s'enfonce et le pupitre affiche « Combat 46 → CIBLE 46 »

#### Scenario: Compétence ajoutée
- **WHEN** Combat (46) est enfoncé et le joueur touche Armes à feu (+15)
- **THEN** le pupitre affiche « CIBLE 61 »

### Requirement: Tubes nixie
Après ENTRÉE, les tubes nixie du pupitre SHALL grésiller environ 1,5 seconde, puis se figer sur le résultat avant d'afficher le verdict. Chaque tube MUST superposer ses dix chiffres derrière une grille hexagonale, un seul allumé. Avec avantage ou désavantage, deux paires de tubes SHALL tourner et la paire écartée MUST s'éteindre. Le résultat MUST être tiré et enregistré avant l'animation.

#### Scenario: Le hasard ne dépend pas de l'animation
- **WHEN** le joueur lance un jet puis ferme la page pendant le grésillement
- **THEN** le jet est déjà dans l'historique, avec son résultat

#### Scenario: Avantage
- **WHEN** le joueur lance avec [+] et obtient 70 et 25 contre 40
- **THEN** la paire 25 reste allumée, la paire 70 s'éteint, et le verdict est « RÉUSSITE »

### Requirement: Attaque avec une arme
Toucher une arme SHALL préparer un jet de Combat et enfoncer d'office la compétence de l'arme si le PJ l'a. Sinon, le jet se fait sur Combat seul (règle du livre) et le pupitre MUST le signaler (« sans Armes à feu »).

#### Scenario: Fusil d'assaut
- **WHEN** le PJ a Combat 46 et Armes à feu, et touche son fusil d'assaut (compétence Armes à feu)
- **THEN** le pupitre affiche « Fusil d'assaut (Combat) 46 + Armes à feu 15 → CIBLE 61 »

#### Scenario: Arme sans la compétence
- **WHEN** le PJ a Combat 46 sans Armes à feu et touche son fusil d'assaut
- **THEN** le pupitre affiche « Fusil d'assaut (Combat) 46 (sans Armes à feu) → CIBLE 46 »
