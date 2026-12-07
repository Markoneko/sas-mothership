# Spec Delta

## REMOVED Requirements

### Requirement: Barre d'équipage
**Reason**: remplacée par le bandeau, de même forme partout (décision de Marko, 7 déc. 2026).
**Migration**: voir « Bandeau ».

### Requirement: Rejoindre un équipage
**Reason**: remplacé par « Embarquer et quitter » (le PJ libre embarque avec un code).
**Migration**: voir « Embarquer et quitter ».

### Requirement: Plusieurs équipages par tableau
**Reason**: un seul équipage de PJ par tableau Miro (décision de Marko, 7 déc. 2026).
**Migration**: voir « Un équipage par tableau » ; base remise à zéro.

### Requirement: Fin d'un équipage
**Reason**: un équipage ne meurt pas, il disparaît, et ses PJ vivants redeviennent libres au lieu d'être bloqués.
**Migration**: voir « Disparition d'un équipage ».

## MODIFIED Requirements

### Requirement: Nouveau PJ
Un joueur SHALL pouvoir créer un PJ, sur le téléphone ou dans le Comlink, en donnant le nom du PJ, un portrait du catalogue à jour et un mot de sécurité, et facultativement le code d'un équipage pour y embarquer. Créé depuis un badge, le PJ reprend le nom et les initiales du joueur ; créé sans badge, il demande les initiales.

#### Scenario: Création complète
- **WHEN** Marko crée « Strasius » depuis son badge avec le portrait `ma-m-01`, le mot « Ypsilon » et le code de Nostromo
- **THEN** Strasius existe, appartient à Marko, est embarqué dans Nostromo, et sa fiche s'ouvre

#### Scenario: Sans équipage
- **WHEN** le joueur laisse le code vide
- **THEN** le PJ est créé libre et le bandeau affiche « SAS// Strasius // libre »

#### Scenario: Plusieurs PJ
- **WHEN** Marko crée un deuxième PJ depuis son badge
- **THEN** ses deux PJ apparaissent dans « Mes PJ »

## ADDED Requirements

### Requirement: Bandeau
Le haut de chaque écran SHALL afficher le bandeau `SAS// <nom du PJ> // <équipage> ▾`, ou `// libre` sans équipage, avec la même forme sur le téléphone et dans Miro. Un clic MUST ouvrir le menu : mes PJ, puis l'équipage (membres « Nom (M.P.) », code, « QUITTER ») ou « EMBARQUER » pour un PJ libre.

#### Scenario: Même forme partout
- **WHEN** Strasius est affiché sur le téléphone et dans le Comlink
- **THEN** les deux bandeaux affichent « SAS// Strasius // Nostromo »

#### Scenario: Renommage visible
- **WHEN** le Warden renomme « Nostromo » en « Prométhée »
- **THEN** le bandeau de tous les membres affiche « Prométhée » en moins de 2 secondes

### Requirement: Un équipage par tableau
Un tableau Miro SHALL avoir au plus un équipage de PJ, créé depuis le Comlink. Le Comlink MUST afficher le nom et le code de cet équipage et la liste de ses PJ.

#### Scenario: Tableau sans équipage
- **WHEN** le Comlink s'ouvre sur un tableau sans équipage
- **THEN** il propose seulement « CRÉER L'ÉQUIPAGE DU TABLEAU »

#### Scenario: PJ embarqué depuis le téléphone
- **WHEN** un joueur embarque son PJ avec le code de l'équipage du tableau
- **THEN** le PJ apparaît dans le Comlink sans autre action

### Requirement: Embarquer et quitter
Un PJ libre SHALL pouvoir embarquer dans un équipage actif en tapant son code, sans tenir compte des majuscules. Un PJ embarqué SHALL pouvoir quitter son équipage et redevenir libre. Son lien et son badge restent valables.

#### Scenario: Code valide
- **WHEN** le joueur tape le code de Nostromo en minuscules
- **THEN** son PJ est embarqué et apparaît dans les membres

#### Scenario: Code inconnu
- **WHEN** le joueur tape un code qui n'existe pas
- **THEN** le menu affiche « Équipage introuvable » et le PJ reste libre

#### Scenario: Quitter
- **WHEN** le joueur choisit « QUITTER »
- **THEN** le PJ est libre et disparaît des membres de l'équipage

### Requirement: Disparition d'un équipage
Le Warden SHALL pouvoir faire disparaître l'équipage depuis le Comlink, en confirmant par son nom. L'équipage MUST être archivé et ne plus pouvoir être embarqué, et ses PJ MUST redevenir libres, toujours modifiables. Le Warden SHALL pouvoir réactiver un équipage disparu.

#### Scenario: Disparition
- **WHEN** le Warden fait disparaître « Nostromo » et tape « Nostromo »
- **THEN** ses PJ affichent « // libre » et restent jouables

#### Scenario: Confirmation erronée
- **WHEN** le Warden tape un autre nom
- **THEN** l'équipage reste actif

#### Scenario: Réactivation
- **WHEN** le Warden réactive « Nostromo »
- **THEN** son code permet de nouveau d'embarquer
