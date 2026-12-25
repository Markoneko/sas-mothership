# jets Specification

## Purpose

Lancer depuis la fiche les jets d100 de Mothership 1E (Player's Survival Guide, p. 18-19).

## Requirements

### Requirement: Lancer un jet
Le joueur SHALL pouvoir lancer un jet d100 sur une stat ou une sauvegarde depuis la fiche, en mode console : il touche la stat ou la sauvegarde, choisit s'il le veut avantage [+], désavantage [–] et une compétence, puis appuie sur ENTRÉE.

#### Scenario: Jet simple
- **WHEN** le joueur appuie sur Force (40) puis sur ENTRÉE, sans option
- **THEN** un d100 de 00 à 99 est tiré et comparé à la cible 40

### Requirement: Nom du jet
Chaque bouton de jet SHALL porter le nom de la stat ou de la sauvegarde et sa valeur, et le résultat MUST rappeler ce nom, pour que le joueur sache toujours quel jet il a fait.

#### Scenario: Résultat nommé
- **WHEN** le joueur lance un jet de Peur (34) et obtient 51
- **THEN** le résultat affiche « Peur », 51 contre 34, et « Échec »

### Requirement: Réussite et échec
Un jet SHALL réussir si le dé est strictement inférieur à la cible (valeur + bonus). Un résultat de 90 à 99 MUST toujours être un échec.

#### Scenario: Réussite
- **WHEN** le dé donne 39 contre une cible de 40
- **THEN** le jet est une réussite

#### Scenario: 90-99 toujours un échec
- **WHEN** le dé donne 92 contre une cible de 105
- **THEN** le jet est un échec

### Requirement: Critiques
Un double (00, 11, 22…) SHALL être un critique : réussite critique si le jet réussit, échec critique sinon. 00 MUST toujours être une réussite critique et 99 toujours un échec critique.

#### Scenario: 00 contre une cible nulle
- **WHEN** le dé donne 00 contre une cible de 0
- **THEN** le jet est une réussite critique

#### Scenario: Échec critique
- **WHEN** le dé donne 66 contre une cible de 40
- **THEN** le jet est un échec critique et la fiche affiche « Jet de panique obligatoire »

### Requirement: Avantage et désavantage
Avec avantage, deux d100 SHALL être tirés et le meilleur gardé ; avec désavantage, le pire. Si le joueur coche les deux, ils MUST s'annuler et un seul dé est tiré.

#### Scenario: Avantage
- **WHEN** le joueur lance avec avantage et obtient 70 et 25 contre une cible de 40
- **THEN** le jet garde 25 et réussit

### Requirement: Stress sur échec
Un jet raté, sur une stat comme sur une sauvegarde, SHALL ajouter 1 au stress du PJ, sans dépasser 20.

#### Scenario: Sauvegarde ratée
- **WHEN** le joueur rate une sauvegarde de Peur avec un stress de 5
- **THEN** son stress passe à 6

### Requirement: Stress au-delà de 20
Le stress ne MUST jamais dépasser 20. Chaque point de stress gagné au-delà de 20 SHALL être retiré à une stat ou une sauvegarde choisie par le joueur (livre p. 20 : « la plus pertinente ») ; la fiche propose par défaut celle du jet raté. Cette règle vaut pour tout gain de stress, y compris ceux de la panique (proposition B).

#### Scenario: Peur ratée à 20 de stress
- **WHEN** le joueur a 20 de stress et rate une sauvegarde de Peur (34)
- **THEN** son stress reste à 20, la fiche lui demande où retirer 1 point en proposant Peur, et s'il valide, sa Peur passe à 33

#### Scenario: Autre choix du joueur
- **WHEN** dans la même situation, le joueur choisit Santé mentale au lieu de Peur
- **THEN** sa Santé mentale baisse de 1 et sa Peur reste à 34

### Requirement: Historique des jets
Les 10 derniers jets du PJ SHALL s'afficher, du plus récent au plus ancien, sur le téléphone et dans le Comlink, chacun avec son heure en petit, le nom de la stat ou sauvegarde, le dé, la cible, réussite ou échec et critique. Un nouveau jet MUST apparaître sur l'autre écran en moins de 2 secondes.

#### Scenario: Jet depuis le téléphone
- **WHEN** le joueur lance un jet sur son téléphone
- **THEN** le Comlink ouvert sur ce PJ affiche ce jet en tête de l'historique en moins de 2 secondes

#### Scenario: Onzième jet
- **WHEN** le PJ a déjà 10 jets dans son historique et en lance un nouveau
- **THEN** le plus ancien disparaît et l'historique compte toujours 10 jets

### Requirement: Mode console
Toucher une source de jet (sauvegarde, stat, arme ou picto cerveau) SHALL griser et bloquer tout le reste de la fiche sauf les sources, [+], [–], les compétences et ENTRÉE. Une touche choisie MUST s'afficher enfoncée et d'une autre couleur. Toucher une autre source SHALL relâcher la précédente ; retoucher la source choisie SHALL quitter le mode console. Le pupitre MUST afficher le calcul de la cible avant le jet.

#### Scenario: Changer de source
- **WHEN** Force est enfoncée et le joueur touche Combat
- **THEN** Force se relâche, Combat s'enfonce et le pupitre affiche « Combat 46 → CIBLE 46 »

#### Scenario: Compétence ajoutée
- **WHEN** Combat (46) est enfoncé et le joueur touche Armes à feu (+15)
- **THEN** le pupitre affiche « CIBLE 61 »

### Requirement: Tubes nixie
Après ENTRÉE, les tubes nixie du pupitre SHALL grésiller environ 1,5 seconde, puis se figer sur le résultat avant d'afficher le verdict. Chaque tube MUST superposer ses dix chiffres derrière une grille hexagonale, un seul allumé. Avec avantage ou désavantage, deux paires de tubes SHALL tourner et la paire écartée MUST s'éteindre. Les chiffres MUST s'afficher de la même façon sur iPhone, Android et ordinateur, sans police à télécharger. Le résultat MUST être tiré et enregistré avant l'animation.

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

### Requirement: Jet libre
Une petite touche ⚄ à gauche de ENTRÉE SHALL scinder la barre, en une courte animation, en quatre touches d5, d10, d20, d100 et une ENTRÉE réduite. Chaque toucher d'un dé MUST en ajouter un (10 dés au plus) et afficher le compte sur la touche ; ENTRÉE lance la main. Les tubes nixie MUST afficher le total ; l'historique SHALL montrer la formule, chaque dé et le total. Retoucher ⚄ SHALL refermer la barre et vider les dés. Un jet libre ne MUST jamais changer le stress ni déclencher de jet de panique.

#### Scenario: Durée d'un effet
- **WHEN** le joueur touche ⚄, puis deux fois d10 et une fois d5, puis ENTRÉE, et obtient 3, 4 et 7
- **THEN** les tubes affichent 14, l'historique « Dés 1d5 + 2d10 (3 + 4 + 7) · TOTAL 14 », et son stress ne change pas

#### Scenario: Jet de réanimation
- **WHEN** le PJ est mort et le Warden demande un jet de réanimation
- **THEN** ⚄ et ENTRÉE restent actifs pour les dés libres, les autres jets restent bloqués

#### Scenario: Main vide
- **WHEN** le joueur a ouvert la barre sans toucher de dé
- **THEN** ENTRÉE reste grisée

### Requirement: Jet rejoué sur l'autre écran
Quand un jet est fait sur un écran (téléphone ou Comlink), l'autre écran ouvert sur ce PJ SHALL faire grésiller ses tubes et révéler le même résultat.

#### Scenario: Jet sur le téléphone
- **WHEN** le joueur lance Force sur son téléphone pendant que le Warden regarde sa fiche dans le Comlink
- **THEN** les tubes du Comlink grésillent puis montrent le même dé et le même verdict

### Requirement: Résultat sous le pion
Après chaque jet, une bulle SHALL s'afficher environ 6 secondes collée sous le pion du PJ sur le tableau Miro, de la largeur du pion, sur trois lignes : le nom du PJ, le jet, le résultat.

#### Scenario: Jet de Force
- **WHEN** Cpl. Davis réussit un jet de Force (34 contre 40)
- **THEN** sous son pion apparaît sur trois lignes « Cpl. Davis », « Force 34 / 40 », « RÉUSSITE », qui disparaît après quelques secondes

### Requirement: Révélation à la fin du tirage
Le résultat d'un jet et ses suites (stress, panique, portrait, derniers jets) SHALL être enregistrés dès ENTRÉE, mais la fiche où le jet est lancé MUST garder l'affichage d'avant jusqu'à la fin du tirage des tubes. Si le stress monte, sa jauge SHALL alors clignoter en rouge et le pupitre afficher l'ancien et le nouveau stress.

#### Scenario: Suspense
- **WHEN** le PJ a 7 de stress et rate un jet
- **THEN** la jauge affiche 7 pendant tout le tirage, puis 8 avec un éclat rouge et « STRESS 7 ▸ 8 »

#### Scenario: Page fermée pendant le tirage
- **WHEN** le joueur ferme la page pendant que les tubes tournent
- **THEN** à la réouverture, la fiche affiche le jet et 8 de stress
