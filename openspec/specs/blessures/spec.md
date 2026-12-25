# blessures Specification

## Purpose

Noter les dégâts reçus par un PJ, tirer ses blessures et garder leurs conséquences sur la fiche, selon Mothership 1E (Player's Survival Guide, p. 28, 29 et 32).

## Requirements

### Requirement: Noter des dégâts
Toucher « PV ± » ou la jauge des PV ou des blessures SHALL ouvrir un panneau de dégâts à la place du pupitre, sur la fiche du joueur comme sur celle ouverte par le Warden. Le montant SHALL se composer avec +1, +5 et +10, puis ENCAISSER l'applique. ANNULER MUST remettre les PV, les blessures et l'armure comme avant le dernier coup, tant que la blessure n'est pas tirée.

#### Scenario: Coup sans armure
- **WHEN** le PJ a 12 PV, aucune armure, et encaisse 5
- **THEN** il a 7 PV

#### Scenario: Erreur de saisie
- **WHEN** le joueur touche ANNULER juste après avoir encaissé 5
- **THEN** il retrouve ses 12 PV

### Requirement: Armure
La réduction de dégâts SHALL être retirée d'abord. Un coup inférieur aux PA portés MUST être arrêté. Un coup égal ou supérieur MUST détruire l'armure, et seul le reste touche les PV. Un coup anti-armure (AA) MUST détruire l'armure et toucher les PV en entier. Quand le PJ porte une armure, le panneau SHALL proposer une coche « SANS ARMURE » pour les dégâts qu'elle n'arrête pas (chute, poison) : tout touche les PV, sans réduction, et l'armure MUST rester intacte. SANS ARMURE et AA MUST s'exclure.

#### Scenario: Coup arrêté
- **WHEN** le PJ porte PA 3 et encaisse 2
- **THEN** ses PV et son armure ne changent pas

#### Scenario: Armure détruite
- **WHEN** le PJ porte PA 3, a 12 PV et encaisse 5
- **THEN** son armure est marquée détruite et il a 10 PV

#### Scenario: Anti-armure
- **WHEN** le PJ porte PA 3, a 12 PV et encaisse 5 avec AA
- **THEN** son armure est marquée détruite et il a 7 PV

#### Scenario: Chute
- **WHEN** le PJ porte PA 3, a 12 PV, coche SANS ARMURE et encaisse 5
- **THEN** il a 7 PV et son armure n'est pas détruite

### Requirement: Blessure à 0 PV
Quand les PV tombent à 0 ou moins, le PJ SHALL gagner une blessure, et ses PV MUST repartir du maximum moins les dégâts restants. Au maximum de blessures, les PV restent à 0.

#### Scenario: Dégâts reportés
- **WHEN** le PJ a 4 PV sur 18, 0 blessure sur 3, sans armure, et encaisse 6
- **THEN** il a 1 blessure et 16 PV

### Requirement: Tirer la blessure
Après une blessure, la fiche SHALL demander ce qui a touché le PJ parmi les cinq types du livre (contondant, hémorragie, balle, feu et explosifs, carnage), puis tirer un d10 dans la table importée, avec les tubes nixie. Avec [+], deux d10 sont tirés et le pire MUST être gardé ; avec [–], le plus doux. Le résultat SHALL rejoindre les derniers jets. Une blessure non tirée MUST rester demandée si la page est fermée.

#### Scenario: Blessure avec [+]
- **WHEN** le joueur choisit [+] et les dés donnent 3 et 7
- **THEN** la blessure 7 s'applique

#### Scenario: Page fermée
- **WHEN** le PJ vient de gagner une blessure et le joueur recharge la page avant de la tirer
- **THEN** la fiche demande encore ce qui l'a touché

#### Scenario: Table absente
- **WHEN** le Warden n'a pas importé les blessures
- **THEN** la fiche affiche « Table des blessures vide : demande au Warden de l'importer », et les PV et blessures sont quand même notés

### Requirement: Conséquences de la blessure
Les effets chiffrés de la blessure (saignement, stress, stress minimum, perte de Force ou de Corps) MUST s'appliquer seuls. Une séquelle durable SHALL s'ajouter aux conditions du PJ, à côté de celles de la panique, et se retirer de la même façon. Quand une séquelle donne [–] à une stat ou une sauvegarde, choisir ce jet MUST enfoncer [–] d'office ; le joueur SHALL pouvoir le relâcher.

#### Scenario: Désavantage automatique
- **WHEN** le PJ a une séquelle qui donne [–] aux jets de Vitesse et le joueur touche Vitesse
- **THEN** [–] est enfoncé, alors qu'il ne l'est pas quand il touche Force

#### Scenario: Séquelle soignée
- **WHEN** le joueur retire cette séquelle de la fiche
- **THEN** Vitesse ne propose plus [–] d'office

### Requirement: Saignement
Tant que le PJ saigne, la fiche SHALL afficher son saignement par round, un bouton « 1 ROUND » qui retire ces PV sans compter l'armure, et un bouton « STOPPÉ » qui le remet à 0. Plusieurs saignements MUST s'additionner.

#### Scenario: Un round passe
- **WHEN** le PJ a 10 PV, un saignement de 2 et le joueur touche « 1 ROUND »
- **THEN** il a 8 PV

### Requirement: Soins
L'onglet SOINS SHALL rendre des PV sans dépasser le maximum, et permettre de retirer une blessure guérie.

#### Scenario: Soin plafonné
- **WHEN** le PJ a 15 PV sur 18 et reçoit 5 PV de soins
- **THEN** il a 18 PV

### Requirement: Jet de mort secret
Au maximum de blessures, la fiche du joueur SHALL annoncer que le Warden fait son jet de mort en secret. Seul le Warden SHALL pouvoir le lancer et le lire, depuis la fiche du PJ. Le résultat MUST rester lisible par le Warden après rechargement, et MUST NOT apparaître sur la fiche ni dans les derniers jets du joueur.

#### Scenario: Côté joueur
- **WHEN** le Warden a lancé le jet de mort d'un PJ
- **THEN** la fiche du joueur affiche toujours « Le Warden fait ton jet de mort en secret », sans résultat

#### Scenario: Côté Warden
- **WHEN** le Warden rouvre la fiche de ce PJ plus tard
- **THEN** il relit le même résultat
