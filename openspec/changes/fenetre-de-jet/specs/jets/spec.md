## MODIFIED Requirements

### Requirement: Lancer un jet
Le joueur SHALL pouvoir lancer un jet d100 sur une stat ou une sauvegarde depuis la fiche. Toucher la stat ou la sauvegarde MUST ouvrir la fenêtre de jet, où le joueur choisit avant de lancer : avantage [+], désavantage [–] ou aucun, et une compétence (Aucune, Formé +10, Expert +15, Maître +20).

#### Scenario: Jet simple
- **WHEN** le joueur appuie sur Force (40), puis LANCER sans option
- **THEN** un d100 de 00 à 99 est tiré et comparé à la cible 40

## ADDED Requirements

### Requirement: Fenêtre de jet
La fenêtre de jet SHALL afficher le nom et la valeur du jet, les options [+] et [–], le choix de la compétence et la cible recalculée à chaque choix. ANNULER MUST la fermer sans lancer. Le jet de panique et la sauvegarde de repos SHALL passer par la même fenêtre, avec [+] et [–] seulement.

#### Scenario: Cible recalculée
- **WHEN** le joueur ouvre Intellect (35) et choisit Expert +15
- **THEN** la fenêtre affiche « CIBLE 50 » avant le jet

#### Scenario: Annuler
- **WHEN** le joueur ouvre Force puis touche ANNULER
- **THEN** aucun jet n'est ajouté à l'historique et le stress ne change pas

### Requirement: Jet générique
Le joueur SHALL pouvoir lancer depuis la fiche n'importe quels dés : raccourcis 1d5, 1d10, 2d10, 1d20, 1d100, ou une formule `NdF+B` (1 à 10 dés, 2 à 100 faces, bonus facultatif). Le total et chaque dé MUST aller dans l'historique ; un jet générique ne change jamais le stress.

#### Scenario: Dégâts
- **WHEN** le joueur lance « 2d10+1 » et obtient 4 et 7
- **THEN** l'historique affiche « 2d10+1 : 4 + 7 + 1 = 12 »

#### Scenario: Formule invalide
- **WHEN** le joueur saisit « 2x10 »
- **THEN** LANCER reste inactif et la fenêtre indique le format attendu

### Requirement: Mise en scène du tirage
Après LANCER, la fenêtre SHALL faire défiler des chiffres pendant environ 1,5 seconde avant de se figer sur le résultat, puis afficher le verdict. Le résultat MUST être tiré et enregistré avant l'animation. Un toucher SHALL passer l'animation ; avec le réglage « réduire les animations » de l'appareil, le résultat MUST s'afficher directement.

#### Scenario: Le hasard ne dépend pas de l'animation
- **WHEN** le joueur lance un jet puis ferme la fenêtre pendant le défilement
- **THEN** le jet est déjà dans l'historique, avec son résultat

#### Scenario: Passer l'animation
- **WHEN** le joueur touche la fenêtre pendant le défilement
- **THEN** le résultat et le verdict s'affichent aussitôt

### Requirement: Message sur le portrait
Après chaque jet, un message bref SHALL s'afficher sur le portrait pendant environ 3 secondes, choisi selon le type de jet et le résultat (réussite, échec, critique, panique évitée, panique, repos, dés).

#### Scenario: Panique évitée
- **WHEN** le joueur réussit un jet de panique
- **THEN** le portrait affiche un message comme « Tu gardes ton sang-froid »
