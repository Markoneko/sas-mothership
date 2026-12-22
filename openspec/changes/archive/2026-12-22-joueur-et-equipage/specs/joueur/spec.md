# Spec Delta

## ADDED Requirements

### Requirement: Badge joueur
Un joueur SHALL pouvoir se créer une fois avec son nom et ses initiales (1 à 3 lettres). Il MUST recevoir un lien personnel, son badge, impossible à deviner, qui ouvre la liste de ses PJ sur n'importe quel appareil, sans compte ni mot de passe.

#### Scenario: Création du badge
- **WHEN** Marko ouvre `mobile.html`, choisit « CRÉER MON BADGE » et tape « Marko », « MP »
- **THEN** son badge est créé et la page affiche son lien et son QR code à garder

#### Scenario: Autre appareil
- **WHEN** Marko ouvre son badge sur un autre téléphone
- **THEN** il voit tous ses PJ

### Requirement: Mes PJ
Le menu du bandeau SHALL lister les PJ du joueur, avec pour chacun « libre » ou le nom de son équipage, et proposer « + NOUVEAU PJ » et « RATTACHER UN PJ ». Un PJ créé depuis un badge MUST appartenir à ce joueur.

#### Scenario: Liste
- **WHEN** Marko a Strasius dans Nostromo et Dr Okafor sans équipage
- **THEN** le menu affiche « Strasius · Nostromo » et « Dr Okafor · libre »

### Requirement: Rattacher un PJ
Un PJ créé sans badge SHALL garder son propre lien. Un joueur SHALL pouvoir l'ajouter à ses PJ en collant ce lien. Un PJ qui appartient déjà à un joueur MUST NOT pouvoir être rattaché à un autre.

#### Scenario: Rattachement
- **WHEN** Marko colle le lien d'un PJ créé sans badge
- **THEN** ce PJ apparaît dans ses PJ

#### Scenario: PJ déjà rattaché
- **WHEN** Marko colle le lien d'un PJ qui appartient à un autre joueur
- **THEN** le menu affiche « Ce PJ a déjà un joueur » et rien ne change
