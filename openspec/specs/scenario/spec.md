# scenario Specification

## Purpose

Donner au Warden, pour chaque mission, les chapitres du scénario avec leurs PNJ, leurs menaces et leur matériel, sans que les joueurs les voient.

## Requirements

### Requirement: Charger un scénario
Le Warden SHALL pouvoir charger un fichier de scénario dans une mission, depuis la page Warden et depuis le Comlink Warden. Un fichier invalide MUST être refusé avec un message qui dit où est l'erreur, sans toucher au scénario en place. Si la mission a déjà un scénario, une confirmation MUST être demandée. Le contenu du livre MUST NOT figurer dans le dépôt.

#### Scenario: Premier chargement
- **WHEN** le Warden charge un fichier valide de 4 chapitres dans une mission sans scénario
- **THEN** la mission affiche ses 4 chapitres, avec le nombre de PNJ et d'objets importés

#### Scenario: Fichier invalide
- **WHEN** un PNJ du fichier n'a pas de nom
- **THEN** le chargement est refusé, le message désigne ce PNJ, et l'ancien scénario reste en place

#### Scenario: Remplacer
- **WHEN** la mission a déjà un scénario et le Warden charge un autre fichier
- **THEN** il doit confirmer, et les fiches des PJ ne changent pas

### Requirement: Onglets de la mission
Pour une mission, le Warden SHALL avoir trois onglets : PJ, PNJ et MATÉRIEL, avec les mêmes données sur le téléphone et dans le Comlink Warden. PNJ et MATÉRIEL SHALL être rangés par chapitre. Sans scénario chargé, ils MUST rester utilisables avec des fiches et objets créés à la main.

#### Scenario: Deux écrans
- **WHEN** le Warden retire 5 PV à une menace sur son téléphone
- **THEN** le Comlink Warden ouvert sur la même mission montre les nouveaux PV en moins de 2 secondes

#### Scenario: Mission sans scénario
- **WHEN** le Warden ouvre l'onglet PNJ d'une mission sans scénario
- **THEN** il peut charger un fichier ou créer une fiche vierge

### Requirement: Fiches de PNJ et de menaces
Une fiche SHALL montrer le nom, une description courte, les notes du Warden, Combat, Instinct, l'attaque et ses dégâts, les PV, les blessures et les PA. Une valeur que le livre ne donne pas MUST rester absente. Le Warden SHALL pouvoir créer une fiche vierge (seul le nom est obligatoire), modifier et supprimer chaque fiche, et ajouter une menace depuis un modèle du scénario.

#### Scenario: Fiche vierge
- **WHEN** le Warden crée « Dr Vance » avec Combat 30 et 10 PV
- **THEN** « Dr Vance » apparaît dans les PNJ du chapitre, prêt à jouer

#### Scenario: Signe particulier
- **WHEN** le Warden tire un signe particulier pour une menace dont le modèle en propose
- **THEN** un d100 désigne un signe de la table du scénario, son texte s'affiche, et ses effets sur les PA ou l'attaque s'appliquent

### Requirement: Dégâts des PNJ et menaces
Le Warden SHALL pouvoir retirer 1, 5 ou 10 PV d'un toucher, ou saisir un coup avec l'armure comptée comme pour un PJ. À 0 PV, la fiche MUST gagner une blessure et ses PV repartir du maximum moins le reste ; au maximum de blessures, elle est hors de combat. ANNULER SHALL défaire le dernier coup.

#### Scenario: Hors de combat
- **WHEN** un PNJ a 3 PV, 0 blessure sur 1, et perd 5 PV
- **THEN** il est affiché hors de combat

### Requirement: Jets des PNJ et menaces
Le Warden SHALL lancer Combat et Instinct avec le même pupitre que les joueurs ([+], [–], tubes nixie), puis les dégâts de l'attaque. Ces jets MUST rester visibles du Warden seul, et n'ajoutent pas de stress.

#### Scenario: Attaque
- **WHEN** le Warden touche Combat 45 puis ENTRÉE et obtient 30
- **THEN** le jet est une réussite, DÉGÂTS lance la formule de l'attaque, et aucun joueur ne voit le jet

### Requirement: Donner du matériel
Dans l'onglet MATÉRIEL, les objets SHALL être rangés par lieu. Toucher un objet puis un PJ MUST l'ajouter à la fiche du PJ : une arme ou une armure du catalogue arrive avec toutes ses règles. Le Warden SHALL pouvoir donner un objet à tous, donner une dotation complète à tous en un geste, et créer un nouvel objet. L'onglet SHALL rappeler à qui chaque objet a été donné. Un PJ sans place MUST être signalé au Warden.

#### Scenario: Donner un revolver
- **WHEN** le Warden touche le revolver puis Kowalski
- **THEN** le revolver est dans les armes de Kowalski avec ses dégâts et ses munitions, et l'onglet affiche « donné à Kowalski »

#### Scenario: Bandeau REÇU
- **WHEN** Kowalski reçoit un objet
- **THEN** sa fiche affiche un bandeau REÇU avec le nom de l'objet, jusqu'à ce que le joueur touche OK

### Requirement: Informations réservées au Warden
Ce que le Warden est seul à voir SHALL être écrit en vert : effet, cachette, quantité. Un objet MAY avoir un nom neutre pour les joueurs. Le PJ MUST recevoir ce nom neutre, sans le vrai nom ni le texte vert. Le Warden SHALL pouvoir donner ensuite le nom seul, ou le nom et le texte vert ; après le nom seul, le texte vert MUST rester possible à donner.

#### Scenario: Objet mystérieux
- **WHEN** le Warden donne « Prototype X » dont le nom neutre est « Boîtier scellé »
- **THEN** la fiche du PJ et son bandeau REÇU affichent « Boîtier scellé », sans autre indication

#### Scenario: Les PJ ont compris
- **WHEN** le Warden touche « Donner le nom seul », puis plus tard « Donner le texte vert »
- **THEN** l'objet devient « Prototype X » sur la fiche, puis le texte vert s'ajoute au journal du PJ

### Requirement: Rien côté joueur
La fiche téléphone et le Comlink joueur MUST NOT afficher ni charger le scénario d'une mission.

#### Scenario: Comlink joueur
- **WHEN** un joueur ouvre le Comlink ou sa fiche
- **THEN** il ne voit ni les PNJ, ni le matériel du scénario, ni leurs notes
