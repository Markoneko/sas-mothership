## ADDED Requirements

### Requirement: Lien Warden
Créer la mission d'un tableau SHALL donner un lien Warden secret, affiché une fois avec un bouton COPIER et retrouvable ensuite dans le Comlink Warden. Le lien MUST ne pas pouvoir être retrouvé par un joueur depuis l'appli. Le navigateur qui a ouvert ou collé ce lien SHALL s'en souvenir pour ce tableau.

#### Scenario: Création de la mission
- **WHEN** Marko crée la mission « Bug Hunt » sur un tableau sans mission
- **THEN** le Comlink affiche son lien Warden et devient le Comlink Warden

#### Scenario: Autre ordinateur
- **WHEN** Marko colle son lien Warden dans le Comlink d'un autre ordinateur, sur le même tableau
- **THEN** ce Comlink devient le Comlink Warden

#### Scenario: Mauvais lien
- **WHEN** quelqu'un colle un lien Warden d'une autre mission ou un lien inventé
- **THEN** le Comlink répond « Lien Warden refusé » et reste un Comlink joueur

### Requirement: Gestes du Warden
Seul le Comlink Warden SHALL proposer : créer, renommer, terminer et réactiver la mission ; importer la table de panique, les tables du livre et le catalogue d'équipement ; voir les badges des joueurs ; créer un PJ prétiré ; supprimer ou déclarer mort un PJ qui n'est pas à lui.

#### Scenario: Comlink joueur
- **WHEN** un joueur ouvre le Comlink avec son badge
- **THEN** il ne voit ni les imports, ni les badges des autres, ni les gestes sur la mission

### Requirement: PJ prétiré
Le Warden SHALL pouvoir créer un PJ sans joueur, embarqué dans la mission. Le premier joueur qui ouvre son lien avec son badge MUST le récupérer dans ses PJ.

#### Scenario: One-shot
- **WHEN** le Warden crée « Sgt. Okafor » et envoie son lien à A., qui l'ouvre sur son téléphone avec son badge
- **THEN** « Sgt. Okafor » apparaît dans les PJ de A., et un second joueur qui ouvre le lien le voit sans le récupérer
