## ADDED Requirements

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
