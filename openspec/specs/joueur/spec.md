# joueur Specification

## Purpose

TBD - created by archiving change joueur-et-equipage. Update Purpose after archive.

## Requirements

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

### Requirement: PJ toujours à un joueur
Tout PJ créé par un joueur MUST appartenir à son badge. Le téléphone SHALL ne plus proposer « PJ SANS BADGE ». Un badge SHALL se créer avec un pseudo unique, sans mot de passe ; taper ce pseudo SHALL l'ouvrir ensuite sur le téléphone comme dans Miro. La fiche d'un PJ ouverte sur le téléphone SHALL toujours proposer « + NOUVEAU PJ » (vers le badge retenu, ou la création d'un badge).

#### Scenario: Fiche d'un PJ venu de Miro
- **WHEN** A. ouvre sur son téléphone le lien d'un PJ créé dans le Comlink
- **THEN** le menu du bandeau propose « + NOUVEAU PJ »

### Requirement: Changer de badge sur le téléphone
La page du badge SHALL proposer CHANGER DE BADGE, qui oublie le badge retenu et revient à l'accueil. Chaque fiche ouverte avec un badge SHALL proposer ← MES PJ.

#### Scenario: Téléphone partagé
- **WHEN** A. touche CHANGER DE BADGE sur la page de son badge
- **THEN** l'accueil propose de nouveau J'AI DÉJÀ UN BADGE et CRÉER MON BADGE, et REPRENDRE MON BADGE n'apparaît plus
