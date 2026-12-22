# equipage Specification

## Purpose

Réunir les PJ en équipages (point d'entrée du jeu) et permettre à chaque joueur de créer ses PJ.

## Requirements

### Requirement: Nouveau PJ
Un joueur SHALL pouvoir créer un PJ depuis son badge, sur le téléphone ou dans son Comlink, en donnant le nom du PJ, un portrait du catalogue à jour et un mot de sécurité. Le PJ reprend le pseudo et les initiales du joueur. Créé sur le téléphone, le PJ MUST naître libre et embarque ensuite depuis le bandeau ; créé dans le Comlink, il MUST embarquer dans la mission du tableau.

#### Scenario: Création complète
- **WHEN** Marko crée « Strasius » depuis son badge avec le portrait `ma-m-01` et le mot « Ypsilon »
- **THEN** Strasius existe, appartient à Marko, et sa fiche s'ouvre

#### Scenario: Sans mission
- **WHEN** le joueur crée un PJ sur le téléphone
- **THEN** le PJ est créé libre et le bandeau affiche « SAS// Strasius // libre »

#### Scenario: Plusieurs PJ
- **WHEN** Marko crée un deuxième PJ depuis son badge
- **THEN** ses deux PJ apparaissent dans « Mes PJ »

#### Scenario: Dans Miro
- **WHEN** le joueur M. crée « Cpl. Davis » dans le Comlink d'un tableau dont la mission est « Bug Hunt »
- **THEN** « Cpl. Davis » est à M. et embarqué dans « Bug Hunt »

### Requirement: Portrait réservé
Un visage choisi par un joueur MUST NOT être proposé aux autres joueurs, quel que soit leur équipage, dès qu'il est choisi pendant la création et tant que le PJ est vivant. Une création abandonnée SHALL libérer le visage tout de suite, ou au plus tard 1 minute après la fermeture de la page. Les visages ajoutés au catalogue SHALL être proposés sans autre action.

#### Scenario: Visage pris
- **WHEN** Cpl. Davis a le visage `ma-m-01`
- **THEN** aucun autre joueur ne peut choisir `ma-m-01`, dans aucun équipage

#### Scenario: Pendant la création
- **WHEN** un joueur vient de choisir `sc-f-01` et n'a pas fini de créer son PJ
- **THEN** `sc-f-01` n'est déjà plus proposé aux autres joueurs

#### Scenario: Création annulée
- **WHEN** un joueur a choisi `sc-f-01` puis annule la création ou choisit un autre visage
- **THEN** `sc-f-01` est aussitôt de nouveau proposé

#### Scenario: Page fermée
- **WHEN** un joueur a choisi `sc-f-01` puis ferme la page sans finir
- **THEN** `sc-f-01` est de nouveau proposé, au plus tard 1 minute après

#### Scenario: Nouveau visage
- **WHEN** un visage est ajouté au catalogue
- **THEN** il est proposé à la création suivante

### Requirement: Supprimer un PJ
« Modifier la fiche » SHALL proposer SUPPRIMER CE PJ. La suppression MUST être confirmée en tapant le nom du PJ (sans tenir compte des majuscules ni des accents). Un PJ supprimé SHALL quitter « Mes PJ », son équipage et la barre d'équipage, et son portrait MUST redevenir libre tout de suite. La fiche MUST rester dans la base, marquée supprimée ; son lien SHALL afficher « PJ supprimé ».

#### Scenario: Confirmation par le nom
- **WHEN** le joueur touche SUPPRIMER CE PJ pour « Cpl. Davis » et tape « cpl. davis »
- **THEN** le bouton SUPPRIMER s'active, et le PJ disparaît de « Mes PJ » une fois touché

#### Scenario: Portrait libéré
- **WHEN** le PJ au portrait `ma-m-03` est supprimé
- **THEN** `ma-m-03` est de nouveau proposé à la création d'un PJ

#### Scenario: Mauvais nom
- **WHEN** le joueur tape « Davis » pour « Cpl. Davis »
- **THEN** le bouton SUPPRIMER reste grisé

### Requirement: Mort d'un PJ
« Modifier la fiche » SHALL proposer LE PJ EST MORT, confirmé en tapant le nom du PJ, et RAMENER À LA VIE pour l'annuler. Un PJ mort MUST garder son portrait ; sa fiche SHALL afficher le portrait barré, « MORT » et la date, et MUST être en lecture seule (aucun jet). Il SHALL rester dans « Mes PJ » (marqué †) et dans la barre d'équipage comme mémorial.

#### Scenario: Mort au combat
- **WHEN** le joueur déclare « Cpl. Davis » mort en tapant son nom
- **THEN** sa fiche montre le portrait barré et « MORT », et ENTRÉE reste grisée

#### Scenario: Erreur
- **WHEN** le joueur touche RAMENER À LA VIE
- **THEN** la fiche redevient normale

### Requirement: Derniers mots
La fenêtre LE PJ EST MORT SHALL proposer trois champs facultatifs : la date (texte libre, préremplie « JJ/MM/2126 » (date du jeu à compléter)), les conditions de la mort et les « FAMOUS LAST WORDS » (titre en anglais dans les deux langues). Sur la fiche d'un mort, ils MUST s'afficher sous le portrait barré, la date saisie remplaçant la date réelle. Ils SHALL rester modifiables dans « Modifier la fiche » et MUST être gardés après RAMENER À LA VIE.

#### Scenario: Mort racontée
- **WHEN** le joueur déclare « Cpl. Davis » mort avec la date « 12/03/2126 », les conditions « Dévoré dans la soute B » et les derniers mots « It's just a cat »
- **THEN** sous le portrait barré s'affichent « MORT LE 12/03/2126 », « Dévoré dans la soute B » et « “It's just a cat” », en français comme en anglais

#### Scenario: Mort sans texte
- **WHEN** le joueur déclare la mort sans remplir les champs
- **THEN** la fiche affiche « MORT LE » et la date du jour, sans autre texte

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

### Requirement: Mission
Le groupe de PJ qui jouent ensemble SHALL s'appeler **mission** à l'écran (FR « mission », EN « mission »), une par tableau Miro. Le Comlink MUST lister seulement les PJ de la mission du tableau.

#### Scenario: Bandeau
- **WHEN** « Cpl. Davis » est embarqué dans « Bug Hunt »
- **THEN** le bandeau affiche « SAS// Cpl. Davis // Bug Hunt »

### Requirement: Mission introuvable
Un tableau dont la mission n'existe plus dans la base SHALL proposer de nouveau CRÉER LA MISSION.

#### Scenario: Base vidée
- **WHEN** la base a été vidée et le Comlink s'ouvre sur un ancien tableau
- **THEN** il propose CRÉER LA MISSION

### Requirement: Un mort reste dans sa mission
Un PJ mort MUST NOT pouvoir quitter sa mission, et TERMINER LA MISSION MUST NOT le libérer : IN MEMORIAM le garde.

#### Scenario: Après la fin
- **WHEN** « Pvt. Hinton » est mort dans « Bug Hunt » et que le Warden termine la mission
- **THEN** IN MEMORIAM montre toujours « Pvt. Hinton » dans le Comlink du tableau
