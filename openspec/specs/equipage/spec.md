# equipage Specification

## Purpose

Réunir les PJ en équipages (point d'entrée du jeu) et permettre à chaque joueur de créer ses PJ.

## Requirements

### Requirement: Nouveau PJ
Un joueur SHALL pouvoir créer un PJ, sur le téléphone ou dans le Comlink, en donnant le nom du PJ, son initiale de joueur, un portrait du catalogue à jour et un mot de sécurité, puis en choisissant : créer un équipage, rejoindre un équipage ou rester sans équipage.

#### Scenario: Création complète
- **WHEN** le joueur M. crée « Cpl. Davis » avec le portrait `ma-m-01`, le mot « Ypsilon », et crée l'équipage « Nostromo »
- **THEN** le PJ existe, l'équipage « Nostromo » existe, et la fiche de Cpl. Davis s'ouvre

#### Scenario: Sans équipage
- **WHEN** le joueur choisit « rester sans équipage »
- **THEN** le PJ est créé et la barre du haut affiche « SAS// — sans équipage »

#### Scenario: Plusieurs PJ
- **WHEN** le joueur M. crée un deuxième PJ dans le même équipage
- **THEN** l'équipage compte deux PJ de M.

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

### Requirement: Barre d'équipage
La barre du haut SHALL afficher `SAS//` suivi du nom de l'équipage du PJ. Un clic MUST ouvrir un menu : nouvel équipage, rejoindre un équipage, renommer l'équipage, avec en dessous les membres (nom du PJ + initiale du joueur) et le code de l'équipage. Le menu SHALL se refermer une fois l'action faite.

#### Scenario: Membres
- **WHEN** le joueur ouvre le menu de l'équipage « Nostromo »
- **THEN** il voit « Cpl. Davis (M.) », « Dr Lane (A.) » et le code de l'équipage

#### Scenario: Renommer
- **WHEN** le joueur renomme « Nostromo » en « Prométhée »
- **THEN** la barre de tous les membres affiche « SAS// Prométhée » en moins de 2 secondes

### Requirement: Rejoindre un équipage
Un PJ SHALL pouvoir rejoindre un équipage en tapant son code, sans tenir compte des majuscules. Dans Miro, les équipages du tableau SHALL aussi être proposés en liste. Un PJ qui rejoint un équipage quitte le précédent ; son lien téléphone reste valable.

#### Scenario: Code valide
- **WHEN** le joueur tape le code de « Nostromo » en minuscules
- **THEN** son PJ rejoint « Nostromo » et apparaît dans la liste des membres

#### Scenario: Code inconnu
- **WHEN** le joueur tape un code qui n'existe pas
- **THEN** le menu affiche « Équipage introuvable » et le PJ ne change pas d'équipage

### Requirement: Plusieurs équipages par tableau
Un tableau Miro SHALL pouvoir accueillir plusieurs équipages. Le Comlink MUST lister les PJ regroupés par équipage.

#### Scenario: Deux équipages
- **WHEN** deux équipages jouent sur le même tableau
- **THEN** le Comlink affiche les PJ sous le nom de leur équipage, et chaque pion suit son PJ

### Requirement: Fin d'un équipage
Le Warden SHALL pouvoir déclarer un équipage mort depuis le menu, en confirmant par le nom de l'équipage. L'équipage MUST alors être archivé : ses PJ restent consultables mais ne sont plus modifiables, et il ne peut plus être rejoint.

#### Scenario: Équipage archivé
- **WHEN** le Warden déclare « Nostromo » mort et tape « Nostromo » pour confirmer
- **THEN** les fiches de ses PJ s'affichent en lecture seule avec la mention « ÉQUIPAGE PERDU »

#### Scenario: Confirmation erronée
- **WHEN** le Warden tape un autre nom
- **THEN** l'équipage reste actif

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
