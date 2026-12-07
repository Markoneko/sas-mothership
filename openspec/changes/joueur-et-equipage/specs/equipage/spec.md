# Spec Delta

## REMOVED Requirements

### Requirement: Barre d'équipage
**Reason**: remplacée par le bandeau, de même forme partout (décision de Marko, 7 déc. 2026).
**Migration**: voir « Bandeau ».

### Requirement: Rejoindre un équipage
**Reason**: remplacé par « Embarquer et quitter » (le PJ libre choisit l'équipage dans une liste, plus de code).
**Migration**: voir « Embarquer et quitter ».

### Requirement: Plusieurs équipages par tableau
**Reason**: un seul équipage de PJ par tableau Miro (décision de Marko, 7 déc. 2026).
**Migration**: voir « Un équipage par tableau » ; base remise à zéro.

### Requirement: Fin d'un équipage
**Reason**: un équipage ne meurt pas, il disparaît, et ses PJ vivants redeviennent libres au lieu d'être bloqués.
**Migration**: voir « Disparition d'un équipage ».

## MODIFIED Requirements

### Requirement: Nouveau PJ
Un joueur SHALL pouvoir créer un PJ, sur le téléphone ou dans le Comlink, en donnant le nom du PJ, un portrait du catalogue à jour et un mot de sécurité. Le PJ MUST naître libre : la création ne demande pas d'équipage, le PJ embarque ensuite depuis le bandeau (décision de Marko, recette du 7 déc. 2026). Créé depuis un badge, le PJ reprend le nom et les initiales du joueur ; créé sans badge, il demande les initiales.

#### Scenario: Création complète
- **WHEN** Marko crée « Strasius » depuis son badge avec le portrait `ma-m-01` et le mot « Ypsilon »
- **THEN** Strasius existe, appartient à Marko, et sa fiche s'ouvre

#### Scenario: Sans équipage
- **WHEN** le joueur crée un PJ, sur le téléphone ou dans un tableau qui a un équipage
- **THEN** le PJ est créé libre et le bandeau affiche « SAS// Strasius // libre »

#### Scenario: Plusieurs PJ
- **WHEN** Marko crée un deuxième PJ depuis son badge
- **THEN** ses deux PJ apparaissent dans « Mes PJ »

## ADDED Requirements

### Requirement: Bandeau
Le haut de chaque écran SHALL afficher le bandeau `SAS// <nom du PJ> // <équipage> ▾`, ou `// libre` sans équipage, avec la même forme sur le téléphone et dans Miro. Un clic MUST ouvrir le menu : mes PJ, puis l'équipage (membres « Nom (M.P.) », « QUITTER ») ou « EMBARQUER » pour un PJ libre.

#### Scenario: Même forme partout
- **WHEN** Strasius est affiché sur le téléphone et dans le Comlink
- **THEN** les deux bandeaux affichent « SAS// Strasius // Nostromo »

#### Scenario: Renommage visible
- **WHEN** le Warden renomme « Nostromo » en « Prométhée »
- **THEN** le bandeau de tous les membres affiche « Prométhée » en moins de 2 secondes

### Requirement: Un équipage par tableau
Un tableau Miro SHALL avoir au plus un équipage de PJ, créé depuis le Comlink ; il est facultatif. Le Comlink MUST aussi garder les PJ créés depuis ce tableau, même libres. Le Comlink MUST afficher le nom de cet équipage, la liste de ses PJ et, pour le Warden, le badge (lien et QR code) de chaque joueur de l'équipage.

#### Scenario: Tableau sans équipage
- **WHEN** le Comlink s'ouvre sur un tableau sans équipage
- **THEN** il propose « + NOUVEAU PJ » et, en option, de créer l'équipage du tableau

#### Scenario: PJ libre dans Miro
- **WHEN** le Warden crée un PJ libre depuis le Comlink
- **THEN** le PJ reste dans la liste du Comlink, avec sa fiche et son pion

#### Scenario: PJ embarqué depuis le téléphone
- **WHEN** un joueur embarque son PJ dans l'équipage du tableau
- **THEN** le PJ apparaît dans le Comlink sans autre action

#### Scenario: Badge perdu
- **WHEN** un joueur a perdu son badge
- **THEN** le Warden retrouve son lien et son QR code dans le Comlink

### Requirement: Embarquer et quitter
Un PJ libre SHALL pouvoir embarquer dans un équipage actif en le choisissant dans la liste des équipages actifs. Un PJ embarqué SHALL pouvoir quitter son équipage et redevenir libre. Son lien et son badge restent valables.

#### Scenario: Embarquer
- **WHEN** le joueur choisit « Nostromo » dans la liste
- **THEN** son PJ est embarqué et apparaît dans les membres

#### Scenario: Équipage disparu
- **WHEN** un équipage a disparu
- **THEN** il n'apparaît plus dans la liste

#### Scenario: Quitter
- **WHEN** le joueur choisit « QUITTER »
- **THEN** le PJ est libre et disparaît des membres de l'équipage

### Requirement: Disparition d'un équipage
Le Warden SHALL pouvoir faire disparaître l'équipage depuis le Comlink, en confirmant par son nom. L'équipage MUST être archivé et ne plus être proposé, et ses PJ MUST redevenir libres, toujours modifiables. Le Warden SHALL pouvoir réactiver un équipage disparu.

#### Scenario: Disparition
- **WHEN** le Warden fait disparaître « Nostromo » et tape « Nostromo »
- **THEN** ses PJ affichent « // libre » et restent jouables

#### Scenario: Confirmation erronée
- **WHEN** le Warden tape un autre nom
- **THEN** l'équipage reste actif

#### Scenario: Réactivation
- **WHEN** le Warden réactive « Nostromo »
- **THEN** il est de nouveau proposé dans la liste
